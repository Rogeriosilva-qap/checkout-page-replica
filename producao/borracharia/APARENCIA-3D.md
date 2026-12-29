# A aparência do 3D: o que mudou e por quê

Origem: um Reel do Elder Lucas (`@oelderlucas`, 28/12/2026) com a tese de que a IA não
entrega 3D ruim por ser ruim — entrega o que você **sabe nomear**. Quem pede "um objeto 3D"
recebe um monte de caixa. Ele lista 12 termos de computação gráfica que mudam o resultado.

A crítica se aplicava direto ao que eu tinha feito aqui. O diagnóstico do projeto antes:

- **nenhuma sombra** — `shadows` desligado no canvas
- **nenhum tone mapping** — saída linear, tudo lavado
- **nenhum mapa de textura** — borracha era cor chapada
- **nenhuma luz de contorno**
- **`ambientLight` em 0.85** — a causa raiz

## O que mais mudou, em ordem

**1. Luz de contorno (rim light).** O maior ganho, de longe. Luz vinda de trás que acende só
a beirada do objeto. O assunto é borracha **preta** sobre fundo **preto**: sem contorno não
há nem contraste de cor para salvar a leitura, e nenhuma quantidade de textura resolve.

**2. Derrubar a luz ambiente de 0.85 para 0.16.** Luz ambiente ilumina toda face por igual,
então a forma some e sobra silhueta chapada. Era a causa raiz do visual de "monte de caixa".

**3. Tone mapping ACES, exposição 1.25.** A saída era linear. ACES dá a curva de câmera que
o olho espera, e com ambiente baixo é ele que segura os realces sem estourar.

**4. Ruído procedural → normal map + mapa de rugosidade.** Gerados em código, sem arquivo:
o bundle roda no browser, sem disco. Dois detalhes que custaram tempo:

- **O ruído tem de ser determinístico.** O Remotion renderiza frames em processos
  paralelos. Com `Math.random` cada processo gera uma textura diferente e o vídeo **pisca**.
  O "aleatório" aqui vem de hash inteiro da coordenada.
- **Malha feita à mão precisa de UV.** A primeira tentativa não mudou nada na tela, porque
  `malhaPneuRodando` só tinha `position`. Sem UV o mapa não tem onde ser amostrado.

**5. Sombra.** Ligada pela prop `shadows` do `ThreeCanvas` — ela existe porque
`ThreeCanvasProps` estende as props do `Canvas` do r3f. É mais confiável que mexer em
`gl.shadowMap` no `onCreated`, porque o r3f configura o renderer antes de compilar os
materiais.

**6. Sombra de contato.** Oclusão de ambiente de verdade exige pós-processamento, que o
projeto não tem. Mas numa câmera quase horizontal o chão aparece de perfil e a sombra
projetada vira um fio: o que o olho cobra é o escurecimento onde a peça encosta. Resolvido
com uma mancha radial deitada no chão.

## O que foi descartado, e por quê

**Refração, cáustica e dispersão interna (subsurface scattering)** não têm uso aqui. São
para vidro, líquido, pele, cera — materiais que deixam luz atravessar. Borracha preta fosca
e metal não deixam. Usar seria enfeite caro e sem efeito.

**Bloom** exige `@react-three/postprocessing`, que não está instalado, e passos extras de
pós-processamento em renderização por software (swangle, 4 núcleos) custam caro. Fica para
quando houver motivo concreto.

**Vapor volumétrico** idem: custo alto para uma cena que não tem fonte de luz visível.

## Erro de calibração que vale lembrar

Com ambiente baixo e ACES ligados, **emissivo passa a dominar**. A prensa, que antes era um
bloco cinza aceitável, virou um tijolo vermelho: o brilho de calor que cobria a máquina
inteira ficou forte demais na nova iluminação. A correção não foi baixar o brilho, foi mudar
onde ele fica — o calor sai pela **junção dos pratos**, que é por onde se vê numa prensa de
verdade.
