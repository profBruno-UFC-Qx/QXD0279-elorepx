import { Router } from "express";

const router = Router();

// Cache simples em memória para a Curiosidade do Dia (evita gastar tokens a cada reload)
let cacheCuriosidade: { data: string; texto: string; titulo: string } | null = null;

router.get("/nasa-apod", async (_req, res) => {
  const apiKey = process.env.NASA_API_KEY || "DEMO_KEY";
  try {
    const response = await fetch(
      `https://api.nasa.gov/planetary/apod?api_key=${apiKey}`
    );
    if (!response.ok) throw new Error("Falha na API da NASA");
    const data = await response.json();
    return res.json(data);
  } catch {
    // Fallback caso a API externa esteja instável na hora da apresentação
    return res.json({
      title: "Nebulosa de Órion (M42)",
      explanation:
        "Uma das regiões de formação estelar mais próximas da Terra, visível a olho nu na constelação de Órion.",
      url: "https://apod.nasa.gov/apod/image/2301/M42_Hubble_960.jpg",
      media_type: "image",
      date: new Date().toISOString().slice(0, 10),
    });
  }
});

router.get("/curiosidade-do-dia", async (_req, res) => {
  const hoje = new Date().toISOString().slice(0, 10);
  if (cacheCuriosidade && cacheCuriosidade.data === hoje) {
    return res.json(cacheCuriosidade);
  }

  // Reaproveite aqui sua função de chamada ao Gemini/DeepSeek (src/lib/llm)
  // ou retorne uma curiosidade científica curada caso a chave não esteja ativa
  cacheCuriosidade = {
    data: hoje,
    titulo: "Por que o céu é azul?",
    texto:
      "A luz solar atravessa a atmosfera e sofre o espalhamento de Rayleigh: comprimentos de onda mais curtos (azul e violeta) se espalham muito mais que o vermelho, preenchendo o céu durante o dia.",
  };

  return res.json(cacheCuriosidade);
});

export default router;