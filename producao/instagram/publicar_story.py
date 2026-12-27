#!/usr/bin/env python3
"""Publica os stories vencidos da fila pela API oficial do Instagram.

Roda no agendador do GitHub. Le producao/instagram/stories-fila.json, publica o que
ja venceu e grava o resultado de volta no proprio arquivo, que por isso e tambem o
historico: nada e publicado duas vezes porque a entrada muda de estado.

Nao recebe nada por argumento a nao ser --simular. O token vem da variavel de
ambiente IG_TOKEN, guardada nos Secrets do repositorio, e nunca e impresso.
"""
import json, os, sys, time, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

API = "https://graph.facebook.com/v23.0"
IG = "17841449808465699"          # conta operacaoaprovacaoconcursos; nao e segredo
FILA = os.path.join(os.path.dirname(__file__), "stories-fila.json")
ATRASO_MAXIMO = timedelta(hours=2)  # nao publica algo muito vencido: o gancho ja passou
TENTATIVAS_MAXIMAS = 3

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

def publicar(item, simular):
    url = url_publica(item["imagem"])
    video = item["imagem"].lower().endswith((".mp4", ".mov"))
    campos = {"media_type": "STORIES", ("video_url" if video else "image_url"): url}
    if simular:
        print(f"   [simulacao] POST {IG}/media  {campos}")
        return {"ok": True, "media_id": "simulado"}

    r = chamar("POST", f"{IG}/media", campos)
    if "error" in r:
        return {"ok": False, "erro": r["error"].get("message", "")[:300]}
    cid = r["id"]

    # Imagem fica pronta quase na hora; video exige espera. A doc recomenda ate 5 min.
    limite = time.time() + (300 if video else 60)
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
    agora = datetime.now(timezone.utc)
    fila = json.load(open(FILA, encoding="utf-8"))
    mudou = False

    for item in fila["stories"]:
        if item.get("status") not in (None, "pendente"):
            continue
        quando = datetime.fromisoformat(item["publicar_em"])
        if quando > agora:
            continue
        if agora - quando > ATRASO_MAXIMO:
            print(f"-> {item['id']}: vencido ha mais de 2h, pulando")
            item["status"] = "perdido"
            mudou = True
            continue

        print(f"-> {item['id']} (previsto {item['publicar_em']})")
        if not cota_livre():
            print("   cota cheia, fica para a proxima rodada")
            continue

        r = publicar(item, simular)
        if simular:
            continue
        mudou = True
        if r["ok"]:
            item["status"] = "publicado"
            item["media_id"] = r["media_id"]
            item["publicado_em"] = agora.isoformat(timespec="seconds")
            print(f"   publicado: {r['media_id']}")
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
