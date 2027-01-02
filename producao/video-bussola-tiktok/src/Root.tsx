import React from "react";
import { Composition } from "remotion";
import { TesteCabelo } from "./tres/TesteCabelo";
import { TesteRosto } from "./tres/TesteRosto";
import { CasoHIV, TOTAL_HIV } from "./promo/CasoHIV";
import { BussolaVideo, VideoProps } from "./Video";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./timing";
import { PatentesVideo, TOTAL_PATENTES } from "./patentes/Patentes";
import { TeaserVideo, TOTAL_TEASER } from "./patentes/Teaser";
import { PorDentroVideo, TOTAL_POR_DENTRO } from "./patentes/PorDentro";
import { CorrecaoVideo, TOTAL_CORRECAO } from "./patentes/Correcao";
import { GabaritoVideo, QuestaoVideo, TOTAL_GABARITO, TOTAL_QUESTAO } from "./patentes/Questao";
import { GabaritoGtaVideo, QuestaoGtaVideo, TOTAL_GABARITO_GTA, TOTAL_QUESTAO_GTA } from "./patentes/QuestaoGta";
import { PlataformaVideo, TOTAL_PLATAFORMA } from "./patentes/Plataforma";
import { SiteVideo, TOTAL_SITE } from "./site/Site";
import { GoiasVideo, TOTAL_GOIAS } from "./goias/Goias";
import { PmspVideo, TOTAL_PMSP } from "./pmsp/Pmsp";
import { JornalVideo, TOTAL_JORNAL } from "./jornal/Jornal";
import { PmgoMilitarVideo, TOTAL_PMGO_MILITAR } from "./pmgo/PmgoMilitar";
import { CebraspeIg, CebraspeTiktok, totalCebraspe } from "./cebraspe/Cebraspe";
import { GcmAd, GcmBio, GcmIg, totalGcm } from "./gcm/GcmGoiania";
import { DezembroVideo, TOTAL_DEZEMBRO } from "./dezembro/Dezembro";
import { PcmgBio, PcmgBioB, PcmgIg, PcmgIgB, totalPcmg } from "./pcmg/Pcmg";
import { VideoaulaGanchoB, VideoaulaVideo, TOTAL_VIDEOAULA, TOTAL_VIDEOAULA_B } from "./videoaula/Videoaula";
import { QuestaoFgvGcmSemFaaa, QuestaoFgvGcmVideo, TOTAL_FGV_GCM } from "./fgv/QuestaoFgvGcm";
import { SERIE_PORT } from "./port/SeriePort";
import { CENAS_15, CENAS_60, CENAS_SITE_15, CENAS_SITE_60, Promo15, Promo60, PromoSite15, PromoSite60, PROMO_DEFAULT, totalCenas } from "./promo/PromoLancamento";
import { RELAMPAGOS, RELAMPAGO_FRAMES, relampagoVideo } from "./relampago/Relampago";
import { HaverAulaVideo, TOTAL_HAVER_AULA } from "./port/HaverAula";
import { DICAS, dicaVideo, totalDica } from "./dica/Dica";
import { AnuncioNacionalH1, AnuncioNacionalH2, AnuncioNacionalH3, CapaNacional, EDITAIS, editalCapa, editalVideo, totalEdital, totalNacional } from "./anuncio/Anuncio";
import { CapaQuizGcmFolha, QuizGcmFolhaVideo, TOTAL_QUIZ_GCM_2 } from "./quiz/QuizGcmFolha";
import { CapaQuizGcm, QuizGcmVideo, TOTAL_QUIZ_GCM } from "./quiz/QuizGcm";
import { CapaPM3D, PoliciaMunicipal3D, TOTAL_PM3D } from "./promo/PoliciaMunicipal3D";
import { TesteVigia } from "./promo/TesteVigia";
import { TOTAL_VIGIA, Vigia } from "./promo/Vigia";
import { Naldo, TOTAL_NALDO } from "./promo/Naldo";
import { Idade35, TOTAL_IDADE } from "./promo/Idade35";
import { GuardaMunicipal, TOTAL_GM } from "./promo/GuardaMunicipal";
import { CapaTiro, TiroAoAlvo, TOTAL_TIRO } from "./promo/TiroAoAlvo";
import { CapaOrdem, OrdemDeEstudo, TOTAL_ORDEM } from "./promo/OrdemDeEstudo";
import { CapaVirada2027, TOTAL_VIRADA, Virada2027Video } from "./promo/Virada2027";
import { CapaJurisPMGO, JurisPMGOVideo, TOTAL_JURIS_PMGO } from "./promo/JurisPMGO";
import { TestePneu } from "./promo/TestePneu";
import { Borracharia, CapaBorracharia, TOTAL_BORRACHARIA } from "./promo/Borracharia";
import { StoryPat1, StoryPat2, StoryPat3, StoryPat4 } from "./quiz/StoriesPatrimonio";
import { StoryOrdem1, StoryOrdem2, StoryOrdem3, StoryTiro1, StoryTiro2, StoryVirada1, StoryVirada2, StoryVirada3 } from "./stories/StoriesAuto";
import { StoryEnquete1, StoryEnquete2, StoryResultado1, StoryResultado2 } from "./stories/StoriesEnquete";
import { CapaQuizPatrimonio, QuizPatrimonioVideo, TOTAL_QUIZ_PATRIMONIO } from "./quiz/QuizPatrimonio";
import { CapaQuizConstDificil, QuizConstDificilVideo, TOTAL_QUIZ_CONST_DIFICIL } from "./quiz/QuizConstDificil";
import { CapaQuizPenalDificil, QuizPenalDificilVideo, TOTAL_QUIZ_PENAL_DIFICIL } from "./quiz/QuizPenalDificil";
import { CapaQuizPenalFolha, QuizPenalFolhaVideo, TOTAL_QUIZ_PENAL } from "./quiz/QuizPenalFolha";
import { CapaQuizConstFolha, QuizConstFolhaVideo, TOTAL_QUIZ_CONST } from "./quiz/QuizConstFolha";
import { CapaQuizPmspFolha, QuizPmspFolhaVideo, TOTAL_QUIZ_PMSP } from "./quiz/QuizPmspFolha";
import { CapaQuizVunespFolha, QuizVunespFolhaVideo, TOTAL_QUIZ_VUNESP } from "./quiz/QuizVunespFolha";
import { CapaQuizGoianiaFolha, QuizGoianiaFolhaVideo, TOTAL_QUIZ_GOIANIA } from "./quiz/QuizGoianiaFolha";
import { CapaQuizGoianiaP1, QuizGoianiaP1Video, TOTAL_QUIZ_GOIANIA_P1 } from "./quiz/QuizGoianiaP1";
import { CapaQuizGoianiaP2, QuizGoianiaP2Video, TOTAL_QUIZ_GOIANIA_P2 } from "./quiz/QuizGoianiaP2";
import { CapaQuizCasosFolha, QuizCasosFolhaVideo, TOTAL_QUIZ_CASOS } from "./quiz/QuizCasosFolha";
import { BaseMatematicaVideo, CapaBaseMatematica, TOTAL_BASE_MAT } from "./matematica/BaseMatematica";
import { RemediosVideo, CapaRemedios, TOTAL_REMEDIOS } from "./remedios/Remedios";
import { FichaPixVideo, CapaFichaPix, TOTAL_FICHA_PIX } from "./fichas/FichaPix";
import { RaioXCaldasVideo, CapaRaioXCaldas, TOTAL_RAIOX_CALDAS } from "./raiox/RaioXCaldas";
import { FichaDrogasVideo, CapaFichaDrogas, TOTAL_FICHA_DROGAS } from "./fichas/FichaDrogas";
import { VerbosTrazerVideo, CapaVerbosTrazer, TOTAL_VERBOS_TRAZER } from "./portugues/VerbosTrazer";
import { MariaDaPenhaVideo, CapaMariaDaPenha, TOTAL_MARIA_DA_PENHA } from "./fichas/MariaDaPenha";
import { QuizPortuguesVideo, CapaQuizPortugues, TOTAL_QUIZ_PORTUGUES } from "./portugues/QuizPortugues";
import { StfSegundaInstanciaVideo, CapaStfSegundaInstancia, TOTAL_STF_SEGUNDA } from "./fichas/StfSegundaInstancia";
import { FichasAudioVideo, CapaFichasAudio, TOTAL_FICHAS_AUDIO } from "./promo/FichasAudio";
import { DepoimentoTiagoVideo, CapaDepoimentoTiago, TOTAL_DEPOIMENTO } from "./promo/DepoimentoTiago";
import { DepoimentoTiagoNarradoVideo, TOTAL_DEPOIMENTO_NARRADO } from "./promo/DepoimentoTiagoNarrado";
import { PadraoBancaVideo, CapaPadraoBanca, TOTAL_PADRAO_BANCA } from "./promo/PadraoBanca";
import { LeiAmbientalVideo, TOTAL_LEI_AMBIENTAL } from "./promo/LeiAmbiental";
import { ComparaConcursosVideo, TOTAL_COMPARA_CONCURSOS } from "./promo/ComparaConcursos";
import { ProvaConfiancaVideo, CapaProvaConfianca, TOTAL_PROVA_CONFIANCA } from "./promo/ProvaConfianca";
import { POVS, povComponent } from "./pov/PovConcurseiro";
import { CapaMacetesRedacao, MacetesRedacaoVideo, TOTAL_MACETES_RED } from "./redacao/MacetesRedacao";
import { CapaTrindade, TOTAL_TRINDADE, TOTAL_TRINDADE_GRUPO, TrindadeGrupoVideo, TrindadeVideo } from "./trindade/Trindade";
import { CapaTudoEmUm, TOTAL_TUDO, TudoEmUmVideo } from "./tudo/TudoEmUm";
import { CapaQuizPortFolha, QuizPortFolhaVideo, TOTAL_QUIZ_PORT } from "./quiz/QuizPortFolha";
import { CapaEsqueletoPratica, EsqueletoPraticaVideo, TOTAL_ESQ_PRATICA } from "./redacao/EsqueletoPratica";
import { CapaEsqueletoRedacao, EsqueletoRedacaoVideo, TOTAL_ESQUELETO } from "./redacao/EsqueletoRedacao";
import { CapaPmGoianiaA, CapaPmGoianiaB, PM_GOIANIA, PmGoianiaA, PmGoianiaB } from "./goiania/PmGoiania";
import { CapaPoliciaGoiania, PoliciaGoianiaVideo, TOTAL_POLICIA_GYN } from "./cidades/PoliciaGoiania";
import { capaCidade, totalCidade, videoCidade, VIDEOS_CIDADES } from "./cidades/Cidades";
import { CentralChamando, INTRO_A, OperacaoNatalA, OperacaoNatalAnuncio, OperacaoNatalB, TOTAL_CENTRAL, TOTAL_NATAL, TOTAL_NATAL_AD } from "./operacao/Operacao";
import { scenesGabarito, scenesQuestao, totalFrames } from "./port/serie-data";
import { GabaritoPortVideo, QuestaoPortVideo, TOTAL_GABARITO_PORT, TOTAL_QUESTAO_PORT } from "./patentes/QuestaoPort";
import { Virada00h05, TOTAL_00H05 } from "./promo/Virada00h05";
import { ViradaFundo, ViradaFundoAlto, LARG_FUNDO, ALT_FUNDO } from "./promo/ViradaFundo";

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="CasoHIV" component={CasoHIV} durationInFrames={TOTAL_HIV} fps={30} width={1080} height={1920} />
  <Composition id="TesteRosto" component={TesteRosto} durationInFrames={2} fps={30} width={1080} height={1920} />
  <Composition id="TesteCabelo" component={TesteCabelo} durationInFrames={2} fps={30} width={1080} height={1920} />
  <Composition id="Naldo" component={Naldo} durationInFrames={TOTAL_NALDO} fps={30} width={1080} height={1920} />
  <Composition id="Idade35" component={Idade35} durationInFrames={TOTAL_IDADE} fps={30} width={1080} height={1920} />
      <Composition id="GuardaMunicipal" component={GuardaMunicipal} durationInFrames={TOTAL_GM} fps={30} width={1080} height={1920} />
  <Composition
    id="BussolaTikTok"
    component={BussolaVideo}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
    defaultProps={{ cta: "bio" } satisfies VideoProps}
  />
  <Composition id="PatentesSimulados" component={PatentesVideo} durationInFrames={TOTAL_PATENTES} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="PorDentroSimulados" component={PorDentroVideo} durationInFrames={TOTAL_POR_DENTRO} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="CorrecaoSimulados" component={CorrecaoVideo} durationInFrames={TOTAL_CORRECAO} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="QuestaoDia" component={QuestaoVideo} durationInFrames={TOTAL_QUESTAO} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="GabaritoDia" component={GabaritoVideo} durationInFrames={TOTAL_GABARITO} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="QuestaoGta" component={QuestaoGtaVideo} durationInFrames={TOTAL_QUESTAO_GTA} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="GabaritoGta" component={GabaritoGtaVideo} durationInFrames={TOTAL_GABARITO_GTA} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="PromoLancamento60" component={Promo60} durationInFrames={totalCenas(CENAS_60)} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={PROMO_DEFAULT} />
      <Composition id="PromoSite60" component={PromoSite60} durationInFrames={totalCenas(CENAS_SITE_60)} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={PROMO_DEFAULT} />
      <Composition id="PromoSite15" component={PromoSite15} durationInFrames={totalCenas(CENAS_SITE_15)} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={PROMO_DEFAULT} />
      <Composition id="PromoLancamento15" component={Promo15} durationInFrames={totalCenas(CENAS_15)} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={PROMO_DEFAULT} />
      {RELAMPAGOS.map((r) => (
        <Composition key={r.id} id={`Relampago-${r.id}`} component={relampagoVideo(r)} durationInFrames={RELAMPAGO_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
      ))}
      <Composition id="OperacaoPapaiNoel-A-WhatsApp" component={OperacaoNatalA} durationInFrames={TOTAL_NATAL + INTRO_A} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="OperacaoPapaiNoel-B-Anuncio" component={OperacaoNatalB} durationInFrames={TOTAL_NATAL} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="OperacaoPapaiNoel-Anuncio-Lancamento15" component={OperacaoNatalAnuncio} durationInFrames={TOTAL_NATAL_AD} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CentralChamando" component={CentralChamando} durationInFrames={TOTAL_CENTRAL} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="AnuncioNacional-h1" component={AnuncioNacionalH1} durationInFrames={totalNacional("h1")} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="AnuncioNacional-h2" component={AnuncioNacionalH2} durationInFrames={totalNacional("h2")} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="AnuncioNacional-h3" component={AnuncioNacionalH3} durationInFrames={totalNacional("h3")} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaNacional" component={CapaNacional} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      {VIDEOS_CIDADES.map((d) => (
        <React.Fragment key={d.id}>
          <Composition id={`Cidade-${d.id}`} component={videoCidade(d)} durationInFrames={totalCidade(d)} fps={FPS} width={WIDTH} height={HEIGHT} />
          <Composition id={`CapaCidade-${d.id}`} component={capaCidade(d)} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
        </React.Fragment>
      ))}
      <Composition id="PoliciaGoiania" component={PoliciaGoianiaVideo} durationInFrames={TOTAL_POLICIA_GYN} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaPoliciaGoiania" component={CapaPoliciaGoiania} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="PmGoiania-A" component={PmGoianiaA} durationInFrames={PM_GOIANIA.A.total} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="PmGoiania-B" component={PmGoianiaB} durationInFrames={PM_GOIANIA.B.total} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaPmGoiania-A" component={CapaPmGoianiaA} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaPmGoiania-B" component={CapaPmGoianiaB} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizGcm" component={QuizGcmVideo} durationInFrames={TOTAL_QUIZ_GCM} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizGcm" component={CapaQuizGcm} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizGcm2" component={QuizGcmFolhaVideo} durationInFrames={TOTAL_QUIZ_GCM_2} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizGcm2" component={CapaQuizGcmFolha} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizPort" component={QuizPortFolhaVideo} durationInFrames={TOTAL_QUIZ_PORT} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizPort" component={CapaQuizPortFolha} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizPenal" component={QuizPenalFolhaVideo} durationInFrames={TOTAL_QUIZ_PENAL} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizPatrimonio" component={QuizPatrimonioVideo} durationInFrames={TOTAL_QUIZ_PATRIMONIO} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="PoliciaMunicipal3D" component={PoliciaMunicipal3D} durationInFrames={TOTAL_PM3D} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaPM3D" component={CapaPM3D} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="TesteVigia" component={TesteVigia} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="Vigia" component={Vigia} durationInFrames={TOTAL_VIGIA} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="TiroAoAlvo" component={TiroAoAlvo} durationInFrames={TOTAL_TIRO} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaTiro" component={CapaTiro} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="OrdemDeEstudo" component={OrdemDeEstudo} durationInFrames={TOTAL_ORDEM} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaOrdem" component={CapaOrdem} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="Virada2027" component={Virada2027Video} durationInFrames={TOTAL_VIRADA} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="ViradaFundoAlto" component={ViradaFundoAlto} durationInFrames={1} fps={FPS} width={1080} height={1920} />
      <Composition id="ViradaFundo" component={ViradaFundo} durationInFrames={1} fps={FPS} width={LARG_FUNDO} height={ALT_FUNDO} />
      <Composition id="Virada00h05" component={Virada00h05} durationInFrames={TOTAL_00H05} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaVirada2027" component={CapaVirada2027} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="JurisPMGO" component={JurisPMGOVideo} durationInFrames={TOTAL_JURIS_PMGO} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaJurisPMGO" component={CapaJurisPMGO} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="Borracharia" component={Borracharia} durationInFrames={TOTAL_BORRACHARIA} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaBorracharia" component={CapaBorracharia} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="TestePneu" component={TestePneu} durationInFrames={40} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryResultado1" component={StoryResultado1} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryResultado2" component={StoryResultado2} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryTiro1" component={StoryTiro1} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryTiro2" component={StoryTiro2} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryEnquete1" component={StoryEnquete1} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryEnquete2" component={StoryEnquete2} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryVirada1" component={StoryVirada1} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryVirada2" component={StoryVirada2} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryVirada3" component={StoryVirada3} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryOrdem1" component={StoryOrdem1} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryOrdem2" component={StoryOrdem2} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryOrdem3" component={StoryOrdem3} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryPat1" component={StoryPat1} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryPat2" component={StoryPat2} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryPat3" component={StoryPat3} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StoryPat4" component={StoryPat4} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizPatrimonio" component={CapaQuizPatrimonio} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizConstDificil" component={QuizConstDificilVideo} durationInFrames={TOTAL_QUIZ_CONST_DIFICIL} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizConstDificil" component={CapaQuizConstDificil} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizPenalDificil" component={QuizPenalDificilVideo} durationInFrames={TOTAL_QUIZ_PENAL_DIFICIL} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizPenalDificil" component={CapaQuizPenalDificil} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizPenal" component={CapaQuizPenalFolha} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizConst" component={QuizConstFolhaVideo} durationInFrames={TOTAL_QUIZ_CONST} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizConst" component={CapaQuizConstFolha} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizPmsp" component={QuizPmspFolhaVideo} durationInFrames={TOTAL_QUIZ_PMSP} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizPmsp" component={CapaQuizPmspFolha} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizVunesp" component={QuizVunespFolhaVideo} durationInFrames={TOTAL_QUIZ_VUNESP} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizVunesp" component={CapaQuizVunespFolha} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizGoiania" component={QuizGoianiaFolhaVideo} durationInFrames={TOTAL_QUIZ_GOIANIA} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizGoiania" component={CapaQuizGoianiaFolha} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizGoianiaP1" component={QuizGoianiaP1Video} durationInFrames={TOTAL_QUIZ_GOIANIA_P1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizGoianiaP1" component={CapaQuizGoianiaP1} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizGoianiaP2" component={QuizGoianiaP2Video} durationInFrames={TOTAL_QUIZ_GOIANIA_P2} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizGoianiaP2" component={CapaQuizGoianiaP2} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizCasos" component={QuizCasosFolhaVideo} durationInFrames={TOTAL_QUIZ_CASOS} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizCasos" component={CapaQuizCasosFolha} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="BaseMatematica" component={BaseMatematicaVideo} durationInFrames={TOTAL_BASE_MAT} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaBaseMatematica" component={CapaBaseMatematica} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="Remedios" component={RemediosVideo} durationInFrames={TOTAL_REMEDIOS} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaRemedios" component={CapaRemedios} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="FichaPix" component={FichaPixVideo} durationInFrames={TOTAL_FICHA_PIX} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaFichaPix" component={CapaFichaPix} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="RaioXCaldas" component={RaioXCaldasVideo} durationInFrames={TOTAL_RAIOX_CALDAS} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaRaioXCaldas" component={CapaRaioXCaldas} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="FichaDrogas" component={FichaDrogasVideo} durationInFrames={TOTAL_FICHA_DROGAS} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaFichaDrogas" component={CapaFichaDrogas} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="VerbosTrazer" component={VerbosTrazerVideo} durationInFrames={TOTAL_VERBOS_TRAZER} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaVerbosTrazer" component={CapaVerbosTrazer} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="MariaDaPenha" component={MariaDaPenhaVideo} durationInFrames={TOTAL_MARIA_DA_PENHA} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaMariaDaPenha" component={CapaMariaDaPenha} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="QuizPortugues" component={QuizPortuguesVideo} durationInFrames={TOTAL_QUIZ_PORTUGUES} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaQuizPortugues" component={CapaQuizPortugues} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="StfSegundaInstancia" component={StfSegundaInstanciaVideo} durationInFrames={TOTAL_STF_SEGUNDA} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaStfSegundaInstancia" component={CapaStfSegundaInstancia} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="FichasAudio" component={FichasAudioVideo} durationInFrames={TOTAL_FICHAS_AUDIO} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaFichasAudio" component={CapaFichasAudio} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="DepoimentoTiago" component={DepoimentoTiagoVideo} durationInFrames={TOTAL_DEPOIMENTO} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaDepoimentoTiago" component={CapaDepoimentoTiago} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="DepoimentoTiagoNarrado" component={DepoimentoTiagoNarradoVideo} durationInFrames={TOTAL_DEPOIMENTO_NARRADO} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="LeiAmbiental" component={LeiAmbientalVideo} durationInFrames={TOTAL_LEI_AMBIENTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="ComparaConcursos" component={ComparaConcursosVideo} durationInFrames={TOTAL_COMPARA_CONCURSOS} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="ProvaConfianca" component={ProvaConfiancaVideo} durationInFrames={TOTAL_PROVA_CONFIANCA} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="PadraoBanca" component={PadraoBancaVideo} durationInFrames={TOTAL_PADRAO_BANCA} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaPadraoBanca" component={CapaPadraoBanca} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaProvaConfianca" component={CapaProvaConfianca} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      {POVS.map((p) => <Composition key={p.id} id={p.id} component={povComponent(p.id)} durationInFrames={p.frames} fps={FPS} width={WIDTH} height={HEIGHT} />)}
      <Composition id="MacetesRedacao" component={MacetesRedacaoVideo} durationInFrames={TOTAL_MACETES_RED} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaMacetesRedacao" component={CapaMacetesRedacao} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="Trindade" component={TrindadeVideo} durationInFrames={TOTAL_TRINDADE} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="TrindadeGrupo" component={TrindadeGrupoVideo} durationInFrames={TOTAL_TRINDADE_GRUPO} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaTrindade" component={CapaTrindade} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="TudoEmUm" component={TudoEmUmVideo} durationInFrames={TOTAL_TUDO} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaTudoEmUm" component={CapaTudoEmUm} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="EsqueletoRedacao" component={EsqueletoRedacaoVideo} durationInFrames={TOTAL_ESQUELETO} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaEsqueletoRedacao" component={CapaEsqueletoRedacao} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="EsqueletoPratica" component={EsqueletoPraticaVideo} durationInFrames={TOTAL_ESQ_PRATICA} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="CapaEsqueletoPratica" component={CapaEsqueletoPratica} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      {EDITAIS.map(([e, gs]) => (
        <React.Fragment key={e.id}>
          {gs.map((g) => <Composition key={g} id={`Anuncio-${e.id}-${g}`} component={editalVideo(e, g)} durationInFrames={totalEdital(e, g)} fps={FPS} width={WIDTH} height={HEIGHT} />)}
          <Composition id={`Capa-${e.id}`} component={editalCapa(e)} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
        </React.Fragment>
      ))}
      {DICAS.map((d) => <Composition key={d.id} id={`Dica-${d.id}`} component={dicaVideo(d)} durationInFrames={totalDica(d)} fps={FPS} width={WIDTH} height={HEIGHT} />)}
      <Composition id="HaverAula" component={HaverAulaVideo} durationInFrames={TOTAL_HAVER_AULA} fps={FPS} width={WIDTH} height={HEIGHT} />
      {SERIE_PORT.map(({ q, Questao, Gabarito }) => (
        <React.Fragment key={q.id}>
          <Composition id={`Port-${q.id}-questao`} component={Questao} durationInFrames={totalFrames(scenesQuestao(q))} fps={FPS} width={WIDTH} height={HEIGHT} />
          <Composition id={`Port-${q.id}-gabarito`} component={Gabarito} durationInFrames={totalFrames(scenesGabarito(q))} fps={FPS} width={WIDTH} height={HEIGHT} />
        </React.Fragment>
      ))}
      <Composition id="QuestaoPort" component={QuestaoPortVideo} durationInFrames={TOTAL_QUESTAO_PORT} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="GabaritoPort" component={GabaritoPortVideo} durationInFrames={TOTAL_GABARITO_PORT} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="PlataformaBussola" component={PlataformaVideo} durationInFrames={TOTAL_PLATAFORMA} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="QuestaoFgvGcm" component={QuestaoFgvGcmVideo} durationInFrames={TOTAL_FGV_GCM} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="QuestaoFgvGcmSemFaaa" component={QuestaoFgvGcmSemFaaa} durationInFrames={TOTAL_FGV_GCM} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="VideoaulaGanchoB" component={VideoaulaGanchoB} durationInFrames={TOTAL_VIDEOAULA_B} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="Videoaula" component={VideoaulaVideo} durationInFrames={TOTAL_VIDEOAULA} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="PcmgIgB" component={PcmgIgB} durationInFrames={totalPcmg("ig", "b")} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="PcmgBioB" component={PcmgBioB} durationInFrames={totalPcmg("bio", "b")} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="PcmgIg" component={PcmgIg} durationInFrames={totalPcmg("ig")} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="PcmgBio" component={PcmgBio} durationInFrames={totalPcmg("bio")} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="Dezembro3Concursos" component={DezembroVideo} durationInFrames={TOTAL_DEZEMBRO} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="GcmIg" component={GcmIg} durationInFrames={totalGcm("ig")} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="GcmBio" component={GcmBio} durationInFrames={totalGcm("bio")} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="GcmAd" component={GcmAd} durationInFrames={totalGcm("ad")} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="CebraspeIg" component={CebraspeIg} durationInFrames={totalCebraspe("ig")} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="CebraspeTiktok" component={CebraspeTiktok} durationInFrames={totalCebraspe("tiktok")} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="PmgoMilitar" component={PmgoMilitarVideo} durationInFrames={TOTAL_PMGO_MILITAR} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="JornalPmsp" component={JornalVideo} durationInFrames={TOTAL_JORNAL} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="PmspDireito" component={PmspVideo} durationInFrames={TOTAL_PMSP} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="Goias2027" component={GoiasVideo} durationInFrames={TOTAL_GOIAS} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="SiteHorizontal" component={SiteVideo} durationInFrames={TOTAL_SITE} fps={FPS} width={1920} height={1080} />
  <Composition id="SiteVertical" component={SiteVideo} durationInFrames={TOTAL_SITE} fps={FPS} width={1080} height={1350} />
  <Composition id="TeaserSimulados" component={TeaserVideo} durationInFrames={TOTAL_TEASER} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
