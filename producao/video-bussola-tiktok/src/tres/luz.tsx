// Luz de contorno compartilhada pelas cenas 3D.
//
// Foi a peca que mais mudou a aparencia do Reel da borracharia, e vale para qualquer
// cena sobre fundo escuro: sem ela, objeto preto sobre fundo preto nao tem silhueta e a
// cena le como um desenho chapado. A luz principal da forma; estas duas, vindas de TRAS,
// desenham a borda e e isso que separa o objeto do fundo.
//
// Nao substitui a luz da cena: entra junto com ela.
import React from "react";

export const Contorno: React.FC<{
  /** distancia das luzes de tras; use a escala da cena (maquete e grande, pneu e pequeno) */
  escala?: number;
  /** forca da borda fria principal */
  forca?: number;
  /** cor da borda fria */
  cor?: string;
}> = ({ escala = 1, forca = 3.0, cor = "#DCE6FF" }) => (
  <>
    <directionalLight position={[-2.2 * escala, 2.6 * escala, -7 * escala]} intensity={forca} color={cor} />
    <directionalLight position={[2.6 * escala, -1.2 * escala, -5.5 * escala]} intensity={forca * 0.47} color="#FFFFFF" />
  </>
);
