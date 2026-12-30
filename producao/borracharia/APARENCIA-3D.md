# A aparência do 3D: o que mudou e por quê

Origem: um Reel do Elder Lucas (`@oelderlucas`, 28/12/2026) com a tese de que a IA não
entrega 3D ruim por ser ruim — entrega o que você **sabe nomear**. Quem pede "um objeto 3D"
recebe um monte de caixa. Ele lista 12 termos de computação gráfica que mudam o resultado.

A crítica se aplicava direto ao que eu tinha feito aqui. O diagnóstico do projeto antes:

- **nenhuma sombra** — `shadows` desligado no canvas
- **tone mapping na curva padrão, sem exposição ajustada**
- **nenhum mapa de textura** — borracha era cor chapada
- **nenhuma luz de contorno**
- **`ambientLight` em 0.85** — a causa raiz

## O que mais mudou, em ordem

**1. Luz de contorno (rim light).** O maior ganho, de longe. Luz vinda de trás que acende só
a beirada do objeto. O assunto é borracha **preta** sobre fundo **preto**: sem contorno não
há nem contraste de cor para salvar a leitura, e nenhuma quantidade de textura resolve.

**2. Derrubar a luz ambiente de 0.85 para 0.16.** Luz ambiente ilumina toda face por igual,
então a forma some e sobra silhueta chapada. Era a causa raiz do visual de "monte de caixa".

**3. Exposição.** Aqui eu me enganei e vale registrar: eu disse que a cena não tinha tone
mapping e que a saída era linear. **Está errado.** O `@react-three/fiber` 9.8.2 já liga
`ACESFilmicToneMapping` por padrão quando `toneMapping` não é passado — confere-se em
`node_modules/@react-three/fiber/dist/events-*.js`. ACES já estava ligado o tempo todo. O que
de fato mudou foi a **exposição** (1.3), que compensa a queda da luz ambiente.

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


## O quinto erro do mesmo tipo

A sombra de contato não aparecia, e eu atribuí à câmera quase horizontal. Estava errado: o
plano da mancha estava **dentro** do `<group rotation={[Math.PI / 2, 0, 0]}>` do pneu. Com
isso ele herdava a rotação e virava um disco **vertical**, atrás da roda, de frente para a
câmera — não encostava no chão em lugar nenhum.

É o quinto erro do mesmo tipo nesta série: peça colocada dentro de um grupo girado, ou
girada para o eixo errado. Os anteriores foram as cintas de aço (torus começa o arco no +X,
lathe no +Z), o cilindro do aro e o cubo (não precisavam de rotação), os raios (tinham de
ficar no plano XZ) e o manchão (olhava para o +Z quando a face do flanco olha para o +Y).

**A regra que fica:** antes de culpar a câmera, a luz ou o material por uma peça que não
aparece, imprimir a posição e a normal dela **em coordenadas de mundo**. As cinco vezes o
sintoma pareceu outra coisa, e as cinco vezes a causa era a mesma.

A mancha agora mora no `Chao`, fora do grupo do pneu, alongada no sentido do rolamento e
estreita na largura do pneu, que é o formato real de uma pegada.

## Um alarme falso

Também foi levantado que o pneu atravessaria o chão, porque o raio externo é 1,971 e o chão
está em −1,80. Conferi: no ponto de contato a carga achata o raio para 1,796, então sobra
folga de 0,004. Não atravessa.

## Virou padrão das outras cenas (30/12)

A mesma receita foi para `maquete`, `obra` e `estande`, que servem o Tiro ao alvo, a Ordem
de estudo e a Polícia Municipal 3D.

**Correção de uma coisa que eu disse.** Falei que a sombra estava desligada nessas cenas.
**Não estava:** as três já abriam o `ThreeCanvas` com `shadows`, e as luzes já tinham
`castShadow`. Quem estava sem o interruptor era só a borracharia. O que de fato faltava ali
era outra coisa: luz de contorno, grão e luz ambiente alta demais.

O que mudou:

- **`src/tres/luz.tsx`** (novo) — `Contorno`, o par de luzes de trás, com escala por cena
  (a maquete é grande, o estande é médio). É a peça que mais rende sobre fundo escuro.
- **Grão no `mat()`** de `maquete.tsx`, que é a fábrica de materiais usada pelas três cenas.
  Um ponto só e as três ganham normal map e mapa de rugosidade. `Caixa` e `Cil` já tinham
  `castShadow`/`receiveShadow`, e `RoundedBoxGeometry` e `CylinderGeometry` já trazem UV,
  então aqui não houve o problema de mapa sem UV que atrapalhou no pneu.
- **Luz ambiente** de 0,55 para 0,22 (estande), 0,52 para 0,20 (obra), 1,25 para 0,55 no
  hemisférico da maquete e 0,8 para 0,25 na Polícia Municipal.
- **Exposição** 1,3 nas três.

`mat(cor, { liso: true })` desliga o grão onde a superfície tiver de ficar espelhada. As
janelas dos prédios não passam pelo `mat()`: usam textura de canvas e seguem iguais.

**Limite:** isso vale para renders novos. Os três vídeos já entregues foram renderizados com
a aparência antiga e continuam como estavam, a não ser que sejam renderizados de novo.
