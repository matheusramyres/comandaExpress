const WIDTH = 42; // 32 (58mm) ou 42~48 (80mm)

const line = "-".repeat(WIDTH);
const lineStrong = "=".repeat(WIDTH);

// centralização REAL (limitada por largura)
const center = (text: string) => {
  text = text.toUpperCase();
  if (text.length >= WIDTH) return text;

  const spaces = Math.floor((WIDTH - text.length) / 2);
  return " ".repeat(spaces) + text;
};

// quebra texto longo corretamente
const wrap = (text: string, size = WIDTH) => {
  text = text.toUpperCase();
  const lines: string[] = [];

  for (let i = 0; i < text.length; i += size) {
    lines.push(text.substring(i, i + size));
  }

  return lines.join("\n");
};

// item formatado corretamente para impressora
const formatItem = (item: any) => {
  let out = "";

  out += `(${item.qty}) ${item.name.toUpperCase()}\n`;

  if (item.details?.length) {
    item.details.forEach((d: string) => {
      out += `   - ${d.toUpperCase()}\n`;
    });
  }

  out += line + "\n";
  return out;
};

export function generateCommand(order: any) {
  const now = new Date();

  const date = now.toLocaleDateString("pt-BR");
  const time = now.toLocaleTimeString("pt-BR");

  let itemsText = "";

  order.items.forEach((item: any) => {
    itemsText += formatItem(item);
  });

  return `
${lineStrong}
${center("COMANDA")}
${lineStrong}

${center(`${date} ${time}`)}
${center(order.establishment || "RESTAURANTE")}
${center("AGRADECEMOS A PREFERENCIA!")}

${line}

${center(`PEDIDO ${order.number}`)}

${line}

ITENS

${itemsText}

CLIENTE
${line}

NOME: ${wrap(order.client?.name || "")}
TELEFONE: ${order.client?.phone || ""}
ENDERECO: ${wrap(order.client?.address || "")}
OBS: ${wrap(order.client?.obs || "")}

${line}

PAGAMENTO

FORMA: ${order.payment?.method || ""}
OBS: ${wrap(order.payment?.obs || "")}

* COBRAR DO CLIENTE *

${line}

TOTAL: R$ ${order.total || "0,00"}
TROCO: ${order.payment?.change || "NAO PRECISA"}

${lineStrong}

POWERED BY MR.DEVELOPMENT
`.toUpperCase();
}
