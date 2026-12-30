#!/usr/bin/env python3
"""Publica os stories vencidos da fila pela API oficial do Instagram.

Roda no agendador do GitHub. Le producao/instagram/stories-fila.json, publica o que
ja venceu e grava o resultado de volta no proprio arquivo, que por isso e tambem o
historico: nada e publicado duas vezes porque a entrada muda de estado.

Argumentos:
Cada entrada da fila publica um story. Uma entrada com "tipo": "reel" publica um
Reel no feed, com a legenda do campo "legenda".

  --testar   CHAMA a API e cria o container, mas NAO publica, e nao mexe na fila.
             Serve para saber se um bloqueio do aplicativo na Meta caiu, sem gastar
             um story da fila e sem risco de publicar o mesmo story duas vezes
             (a fila da main e a mesma, e o agendador continua rodando em paralelo).

O token vem da variavel de ambiente IG_TOKEN, guardada nos Secrets do repositorio,
e nunca e impresso.
"""
import json, os, sys, time, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

API = "https://graph.facebook.com/v23.0"
IG = "17841449808465699"          # conta operacaoaprovacaoconcursos; nao e segredo
FILA = os.path.join(os.path.dirname(__file__), "stories-fila.json")
# O agendador do GitHub e sabidamente irregular: pedimos de 15 em 15 minutos e ele
# rodou 4 vezes em 24 horas. Por isso o atraso nao pode mais custar o story.
# Regra: publica a qualquer momento ate as 21h45; passou disso, o story NAO se perde,
# ele reagenda para o mesmo horario do dia seguinte.
HORA_LIMITE = 21        # ultima hora aceitavel de publicacao (Brasilia)
MINUTO_LIMITE = 45
REAGENDAMENTOS_MAXIMOS = 3
TENTATIVAS_MAXIMAS = 3
BR = timezone(timedelta(hours=-3))

def chamar(metodo, caminho, campos=None):
    token = os.environ["IG_TOKEN"]
    url = f"{API}/{caminho}"
    dados = urllib.parse.urlencode(campos or {}).encode() if metodo == "POST" else None
    if metodo == "GET" and campos:
        url += "?" + urllib.parse.urlencode(campos)
    req = urllib.request.Request(url, data=dados, method=metodo)
    req.add_header("Authorization", "Bearer " + token)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        corpo = e.read().decode("utf-8", "replace")
        try:
            return {"error": json.loads(corpo).get("error", {"message": corpo})}
        except Exception:
            return {"error": {"message": corpo[:400]}}

def url_publica(caminho_no_repo):
    repo = os.environ.get("GITHUB_REPOSITORY", "rogeriosilva-qap/checkout-page-replica")
    ref = os.environ.get("GITHUB_REF_NAME", "main")
    return f"https://raw.githubusercontent.com/{repo}/{ref}/{caminho_no_repo}"

def cota_livre():
    r = chamar("GET", f"{IG}/content_publishing_limit", {"fields": "quota_usage,config"})
    try:
        d = r["data"][0]
        usado, total = d["quota_usage"], d["config"]["quota_total"]
        print(f"   cota: {usado}/{total}")
        return usado < total
    except Exception:
        return True  # sem leitura de cota, segue: o media_publish e quem aplica o limite

def publicar(item, simular, so_testar=False):
    url = url_publica(item["imagem"])
    video = item["imagem"].lower().endswith((".mp4", ".mov"))
    reel = item.get("tipo") == "reel"
    if reel:
        # Reel e outro tipo de publicacao: vai no feed, aceita legenda e precisa ser
        # video. Story nao aceita legenda nenhuma, por isso os campos sao separados.
        if not video:
            return {"ok": False, "erro": "reel exige arquivo de video"}
        campos = {"media_type": "REELS", "video_url": url,
                  "caption": item.get("legenda", ""), "share_to_feed": "true"}
    else:
        campos = {"media_type": "STORIES", ("video_url" if video else "image_url"): url}
    if simular:
        print(f"   [simulacao] POST {IG}/media  {campos}")
        return {"ok": True, "media_id": "simulado"}

    r = chamar("POST", f"{IG}/media", campos)
    if "error" in r:
        return {"ok": False, "erro": r["error"].get("message", "")[:300]}
    cid = r["id"]
    if so_testar:
        # E aqui que o bloqueio do aplicativo aparece: se o container foi criado, a
        # conta esta liberada. Para por aqui, sem publicar.
        print(f"   [teste] container criado: {cid} — a API aceitou")
        # Criar o container so prova que a URL foi aceita. Quem diz se o arquivo
        # presta e o status: FINISHED significa que a Meta baixou e processou o
        # video. Esperamos por ele e paramos aqui, sem publicar.
        limite = time.time() + (600 if reel else 120)
        while time.time() < limite:
            st = chamar("GET", cid, {"fields": "status_code,status"})
            sc = st.get("status_code")
            if sc == "FINISHED":
                print("   [teste] arquivo processado: FINISHED — pronto para publicar")
                return {"ok": True, "media_id": None, "teste": True}
            if sc in ("ERROR", "EXPIRED"):
                return {"ok": False, "erro": f"container {sc}: {st.get('status','')[:200]}"}
            time.sleep(15)
        return {"ok": False, "erro": "container nao ficou pronto a tempo"}

    # Imagem fica pronta quase na hora; video exige espera. A doc recomenda ate 5 min.
    limite = time.time() + (600 if reel else 300 if video else 60)
    while time.time() < limite:
        s = chamar("GET", cid, {"fields": "status_code"}).get("status_code")
        if s == "FINISHED":
            break
        if s in ("ERROR", "EXPIRED"):
            return {"ok": False, "erro": f"container {s}"}
        time.sleep(20 if video else 3)
    else:
        return {"ok": False, "erro": "container nao ficou pronto a tempo"}

    r = chamar("POST", f"{IG}/media_publish", {"creation_id": cid})
    if "error" in r:
        return {"ok": False, "erro": r["error"].get("message", "")[:300]}
    return {"ok": True, "media_id": r["id"]}

def main():
    simular = "--simular" in sys.argv
    so_testar = "--testar" in sys.argv
    agora = datetime.now(timezone.utc)
    fila = json.load(open(FILA, encoding="utf-8"))
    mudou = False

    for item in fila["stories"]:
        if item.get("status") not in (None, "pendente"):
            continue
        quando = datetime.fromisoformat(item["publicar_em"])
        if quando > agora:
            continue
        # Passou da hora limite do dia? Empurra para amanha em vez de perder.
        local = quando.astimezone(BR)
        limite = agora.astimezone(BR).replace(hour=HORA_LIMITE, minute=MINUTO_LIMITE,
                                              second=0, microsecond=0)
        if agora.astimezone(BR) > limite or agora.astimezone(BR).date() > local.date():
            n = item.get("reagendamentos", 0) + 1
            if n > REAGENDAMENTOS_MAXIMOS:
                print(f"-> {item['id']}: reagendado {REAGENDAMENTOS_MAXIMOS}x sem sair, desistindo")
                item["status"] = "perdido"
            else:
                novo = (local + timedelta(days=1)).isoformat(timespec="seconds")
                print(f"-> {item['id']}: fora da janela, reagendado para {novo}")
                item["publicar_em"] = novo
                item["reagendamentos"] = n
            mudou = True
            continue

        print(f"-> {item['id']} (previsto {item['publicar_em']})")
        if not cota_livre():
            print("   cota cheia, fica para a proxima rodada")
            continue

        r = publicar(item, simular, so_testar)
        if simular:
            continue
        if so_testar:
            # modo teste nao grava nada: a fila fica como estava
            print("   [teste] " + ("API LIBERADA" if r["ok"] else f"AINDA BLOQUEADA: {r['erro']}"))
            print("ALTEROU=0")
            return
        mudou = True
        if r["ok"]:
            item["status"] = "publicado"
            item["media_id"] = r["media_id"]
            item["publicado_em"] = agora.isoformat(timespec="seconds")
            print(f"   publicado: {r['media_id']}")
        elif "api access blocked" in r["erro"].lower() or "5258005" in r["erro"]:
            # Bloqueio no aplicativo, do lado da Meta: nao e defeito do story nem da
            # arte, e nada aqui conserta. Nao gasta tentativa — espera passar.
            item["erro"] = r["erro"]
            print(f"   aplicativo bloqueado pela Meta, nao conta como tentativa")
        else:
            item["tentativas"] = item.get("tentativas", 0) + 1
            item["erro"] = r["erro"]
            print(f"   falhou: {r['erro']}")
            if item["tentativas"] >= TENTATIVAS_MAXIMAS:
                item["status"] = "falhou"
                print("   desistindo depois de 3 tentativas")

    if mudou:
        json.dump(fila, open(FILA, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        open(FILA, "a", encoding="utf-8").write("\n")
    print("ALTEROU=" + ("1" if mudou else "0"))

if __name__ == "__main__":
    main()
