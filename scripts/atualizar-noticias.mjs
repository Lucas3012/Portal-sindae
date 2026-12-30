import fs from "node:fs";
import path from "node:path";

const URL_FONTE = "https://www.sindae-ba.org.br/";
const SAIDA = path.resolve("data/noticias.json");

function limparHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function extrairNoticias(html) {
  const encontrados = [];
  const regexLink = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;

  while ((match = regexLink.exec(html)) !== null) {
    const href = match[1].trim();
    const texto = limparHtml(match[2]);

    if (
      texto.length >= 25 &&
      texto.length <= 220 &&
      !/^(home|a entidade|acordos coletivos|jurídicos|imprensa|filiação|balancetes|fale conosco|leia mais|anterior|próximo)$/i.test(texto) &&
      (/noticia|notícias|sindae|embasa|saae|cerb|ppr|escala|audiência|assembleia|edital/i.test(texto) ||
        /noticia|materia|comunicado/i.test(href))
    ) {
      const urlAbsoluta = href.startsWith("http")
        ? href
        : new URL(href, URL_FONTE).toString();

      if (!encontrados.some((item) => item.titulo === texto)) {
        encontrados.push({
          titulo: texto,
          url: urlAbsoluta,
          data: new Date().toISOString().slice(0, 10)
        });
      }
    }
    if (encontrados.length >= 8) break;
  }

  return encontrados;
}

async function main() {
  const res = await fetch(URL_FONTE, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; PortalSindaeBot/1.0; +https://lucas3012.github.io/Portal-sindae/)"
    }
  });

  if (!res.ok) {
    throw new Error(`Falha ao buscar ${URL_FONTE}: HTTP ${res.status}`);
  }

  const html = await res.text();
  const itens = extrairNoticias(html);

  if (itens.length === 0) {
    console.warn("Nenhuma notícia extraída; mantendo data/noticias.json anterior.");
    return;
  }

  const payload = {
    atualizado_em: new Date().toISOString(),
    fonte: URL_FONTE,
    itens
  };

  fs.writeFileSync(SAIDA, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(`Salvas ${itens.length} notícias em ${SAIDA}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
