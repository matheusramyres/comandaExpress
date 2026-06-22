import React, { useState, useMemo } from "react";
import { generateCommand } from "./utils/printCommand";

interface Item {
  id: string;
  qty: number;
  name: string;
  details?: string[];
  price: number;
}

export default function OrderScreen() {
  // 1. Estados Gerais do Estabelecimento e Pedido
  const [establishment, setEstablishment] = useState("RAVI'S");
  const [orderNumber, setOrderNumber] = useState(1);

  // Estados do Cliente e Pagamento
  const [client, setClient] = useState({
    name: "",
    phone: "",
    address: "",
    barrio: "",
    obs: "",
  });
  const [payment, setPayment] = useState({
    method: "PIX",
    change: "",
    obs: "",
  });

  // Estado do Carrinho
  const [items, setItems] = useState<Item[]>([]);

  // Estados para a Pizza Dinâmica (Múltiplos Sabores)
  const [pizzaSize, setPizzaSize] = useState<"P" | "M" | "G" | "GG">("G");
  const [pizzaPrice, setPizzaPrice] = useState("45,00");
  const [pizzaFlavors, setPizzaFlavors] = useState<string[]>([""]);

  // Estados para Esfiha e Bebidas
  const [esfihaName, setEsfihaName] = useState("");
  const [esfihaQty, setEsfihaQty] = useState(1);
  const [esfihaPrice, setEsfihaPrice] = useState("");

  const [drinkName, setDrinkName] = useState("");
  const [drinkQty, setDrinkQty] = useState(1);
  const [drinkPrice, setDrinkPrice] = useState("");

  // 🛠️ FUNÇÃO DE MÁSCARA: Permite apenas números e uma única vírgula/ponto decimal
  const handleMoneyFormat = (value: string) => {
    // Remove tudo o que não for número, ponto ou vírgula
    let cleanValue = value.replace(/[^0-9.,]/g, "");
    // Transforma pontos em vírgulas para manter o padrão visual do utilizador
    cleanValue = cleanValue.replace(/\./g, ",");
    // Garante que só existe uma vírgula no texto
    const parts = cleanValue.split(",");
    if (parts.length > 2) {
      cleanValue = parts[0] + "," + parts.slice(1).join("");
    }
    return cleanValue;
  };

  // 🛠️ FUNÇÃO PARA CONVERTER STRING BRASILEIRA PARA NUMBER DO JAVASCRIPT
  const parseMoneyValue = (value: string): number => {
    if (!value) return 0;
    const standardized = value.replace(/\s/g, "").replace(",", ".");
    return parseFloat(standardized) || 0;
  };

  // Função para limpar completamente a tela e reiniciar o pedido do zero
  const handleResetAll = () => {
    if (
      window.confirm(
        "Tens a certeza de que desejas limpar todo o pedido e recomeçar do zero?",
      )
    ) {
      setClient({ name: "", phone: "", address: "", barrio: "", obs: "" });
      setPayment({ method: "PIX", change: "", obs: "" });
      setItems([]);
      setPizzaSize("G");
      setPizzaPrice("45,00");
      setPizzaFlavors([""]);
      setEsfihaName("");
      setEsfihaQty(1);
      setEsfihaPrice("");
      setDrinkName("");
      setDrinkQty(1);
      setDrinkPrice("");
    }
  };

  // Gerenciamento de Sabores
  const addFlavorField = () => {
    if (pizzaFlavors.length < 4) setPizzaFlavors([...pizzaFlavors, ""]);
  };
  const removeFlavorField = (index: number) => {
    if (pizzaFlavors.length > 1) {
      setPizzaFlavors(pizzaFlavors.filter((_, i) => i !== index));
    }
  };
  const handleFlavorChange = (index: number, value: string) => {
    const updated = [...pizzaFlavors];
    updated[index] = value;
    setPizzaFlavors(updated);
  };

  // Handlers de Inserção com conversão numérica segura
  const handleAddPizza = (e: React.FormEvent) => {
    e.preventDefault();
    const validFlavors = pizzaFlavors
      .filter((f) => f.trim() !== "")
      .map((f) => f.toUpperCase());
    if (validFlavors.length === 0)
      return alert("Adicione pelo menos um sabor!");

    const price = parseMoneyValue(pizzaPrice);

    const newItem: Item = {
      id: Date.now().toString(),
      qty: 1,
      name: `PIZZA ${pizzaSize}`,
      details: validFlavors.map((f) => `1/${validFlavors.length} ${f}`),
      price: price,
    };

    setItems([...items, newItem]);
    setPizzaFlavors([""]);
  };

  const handleAddEsfiha = (e: React.FormEvent) => {
    e.preventDefault();
    if (!esfihaName.trim()) return;

    const newItem: Item = {
      id: Date.now().toString(),
      qty: esfihaQty,
      name: `ESFIHA ${esfihaName.toUpperCase()}`,
      details: [],
      price: parseMoneyValue(esfihaPrice),
    };
    setItems([...items, newItem]);
    setEsfihaName("");
    setEsfihaQty(1);
    setEsfihaPrice("");
  };

  const handleAddDrink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drinkName.trim()) return;

    const newItem: Item = {
      id: Date.now().toString(),
      qty: drinkQty,
      name: drinkName.toUpperCase(),
      details: [],
      price: parseMoneyValue(drinkPrice),
    };
    setItems([...items, newItem]);
    setDrinkName("");
    setDrinkQty(1);
    setDrinkPrice("");
  };

  // Cálculo Dinâmico do Total
  const total = useMemo(() => {
    const sum = items.reduce((acc, item) => acc + item.price * item.qty, 0);
    return sum.toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }, [items]);

  // Envio direto para o processo do Electron
  const handlePrintReal = () => {
    const orderData = {
      number: orderNumber,
      establishment,
      items,
      client,
      payment,
      total,
    };

    const asciiReceipt = generateCommand(orderData);
    console.log(asciiReceipt);

    if (window.electron && window.electron.printCommand) {
      window.electron.printCommand(asciiReceipt);
      alert(`Pedido #${orderNumber} enviado com sucesso para a impressora!`);
      setOrderNumber((prev) => prev + 1);

      // Limpa os estados automaticamente para o próximo cliente
      setItems([]);
      setClient({ name: "", phone: "", address: "", barrio: "", obs: "" });
      setPayment({ method: "PIX", change: "", obs: "" });
    } else {
      alert(
        "Erro de comunicação: O canal window.electron.printCommand não foi detetado.",
      );
    }
  };

  return (
    <div
      style={{
        display: "flex",
        gap: "20px",
        padding: "20px",
        fontFamily: "sans-serif",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
      {/* SEÇÃO DA ESQUERDA: ENTRADA DE DADOS */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "15px",
        }}
      >
        {/* Cabeçalho e Ação de Reinício Global */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "2px solid #ddd",
            paddingBottom: "10px",
          }}
        >
          <h2 style={{ margin: 0 }}>Lançamento de Pedido #{orderNumber}</h2>
          <button
            type="button"
            onClick={handleResetAll}
            style={{
              padding: "10px 15px",
              backgroundColor: "#dc3545",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            🔄 LIMPAR TODO O PEDIDO
          </button>
        </div>

        {/* 1. Seleção do Estabelecimento */}
        <div
          style={{
            background: "#f8f9fa",
            padding: "12px",
            borderRadius: "6px",
            border: "1px solid #ddd",
          }}
        >
          <label
            style={{
              fontWeight: "bold",
              display: "block",
              marginBottom: "5px",
            }}
          >
            1. Selecione o Estabelecimento
          </label>
          <select
            value={establishment}
            onChange={(e) => setEstablishment(e.target.value)}
            style={{ padding: "8px", width: "100%", fontSize: "14px" }}
          >
            <option value="RAVI'S(WhatApp)">RAVI'S(WhatApp)</option>
            <option value="TOP35">TOP35</option>
          </select>
        </div>

        {/* 2. Formulário de Pizza com N Sabores */}
        <div
          style={{
            background: "#f8f9fa",
            padding: "12px",
            borderRadius: "6px",
            border: "1px solid #ddd",
          }}
        >
          <h4 style={{ margin: "0 0 10px 0" }}>
            2. Montar Pizza (Multi-Sabores)
          </h4>
          <form onSubmit={handleAddPizza}>
            <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
              <select
                value={pizzaSize}
                onChange={(e) => setPizzaSize(e.target.value as any)}
                style={{ padding: "6px", flex: 1 }}
              >
                <option value="P">Pequena (P)</option>
                <option value="M">Média (M)</option>
                <option value="G">Grande (G)</option>
                <option value="GG">Gigante (GG)</option>
              </select>
              <input
                type="text"
                placeholder="Preço (Ex: 45,00)"
                value={pizzaPrice}
                onChange={(e) =>
                  setPizzaPrice(handleMoneyFormat(e.target.value))
                }
                style={{ padding: "6px", width: "150px" }}
              />
            </div>

            <label
              style={{
                fontSize: "13px",
                fontWeight: "bold",
                display: "block",
                marginBottom: "5px",
              }}
            >
              Sabores da Pizza:
            </label>
            {pizzaFlavors.map((flavor, index) => (
              <div
                key={index}
                style={{ display: "flex", gap: "5px", marginBottom: "5px" }}
              >
                <input
                  type="text"
                  placeholder={`Digite o ${index + 1}º sabor (Ex: Calabresa)`}
                  value={flavor}
                  onChange={(e) => handleFlavorChange(index, e.target.value)}
                  style={{ padding: "6px", flex: 1 }}
                />
                {pizzaFlavors.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeFlavorField(index)}
                    style={{
                      background: "#dc3545",
                      color: "#fff",
                      border: "none",
                      padding: "0 10px",
                      cursor: "pointer",
                    }}
                  >
                    X
                  </button>
                )}
              </div>
            ))}

            <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
              <button
                type="button"
                onClick={addFlavorField}
                disabled={pizzaFlavors.length >= 4}
                style={{ padding: "6px 12px", cursor: "pointer" }}
              >
                + Adicionar Sabor
              </button>
              <button
                type="submit"
                style={{
                  padding: "6px 12px",
                  background: "#28a745",
                  color: "#fff",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Inserir Pizza
              </button>
            </div>
          </form>
        </div>

        {/* 3. Formulário de Esfihas */}
        <div
          style={{
            background: "#f8f9fa",
            padding: "12px",
            borderRadius: "6px",
            border: "1px solid #ddd",
          }}
        >
          <h4 style={{ margin: "0 0 10px 0" }}>3. Adicionar Esfiha</h4>
          <form
            onSubmit={handleAddEsfiha}
            style={{ display: "flex", gap: "8px" }}
          >
            <input
              type="text"
              placeholder="Sabor da Esfiha (Ex: Carne)"
              value={esfihaName}
              onChange={(e) => setEsfihaName(e.target.value)}
              style={{ padding: "6px", flex: 2 }}
            />
            <input
              type="number"
              placeholder="Qtd"
              min="1"
              value={esfihaQty}
              onChange={(e) => setEsfihaQty(parseInt(e.target.value) || 1)}
              style={{ padding: "6px", width: "60px" }}
            />
            <input
              type="text"
              placeholder="Preço Un."
              value={esfihaPrice}
              onChange={(e) =>
                setEsfihaPrice(handleMoneyFormat(e.target.value))
              }
              style={{ padding: "6px", width: "90px" }}
            />
            <button
              type="submit"
              style={{
                padding: "6px 12px",
                background: "#007bff",
                color: "#fff",
                border: "none",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              +
            </button>
          </form>
        </div>

        {/* 4. Formulário de Bebidas */}
        <div
          style={{
            background: "#f8f9fa",
            padding: "12px",
            borderRadius: "6px",
            border: "1px solid #ddd",
          }}
        >
          <h4 style={{ margin: "0 0 10px 0" }}>4. Adicionar Bebida</h4>
          <form
            onSubmit={handleAddDrink}
            style={{ display: "flex", gap: "8px" }}
          >
            <input
              type="text"
              placeholder="Nome da Bebida (Ex: Coca Cola 2L)"
              value={drinkName}
              onChange={(e) => setDrinkName(e.target.value)}
              style={{ padding: "6px", flex: 2 }}
            />
            <input
              type="number"
              placeholder="Qtd"
              min="1"
              value={drinkQty}
              onChange={(e) => setDrinkQty(parseInt(e.target.value) || 1)}
              style={{ padding: "6px", width: "60px" }}
            />
            <input
              type="text"
              placeholder="Preço Un."
              value={drinkPrice}
              onChange={(e) => setDrinkPrice(handleMoneyFormat(e.target.value))}
              style={{ padding: "6px", width: "90px" }}
            />
            <button
              type="submit"
              style={{
                padding: "6px 12px",
                background: "#007bff",
                color: "#fff",
                border: "none",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              +
            </button>
          </form>
        </div>

        {/* Dados de Entrega e Pagamento */}
        <div
          style={{
            background: "#f8f9fa",
            padding: "12px",
            borderRadius: "6px",
            border: "1px solid #ddd",
          }}
        >
          <h4 style={{ margin: "0 0 10px 0" }}>Dados de Entrega & Pagamento</h4>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "8px",
              marginBottom: "8px",
            }}
          >
            <input
              placeholder="Nome do Cliente"
              value={client.name}
              onChange={(e) => setClient({ ...client, name: e.target.value })}
              style={{ padding: "6px" }}
            />
            <input
              placeholder="Telefone de Contato"
              value={client.phone}
              onChange={(e) => setClient({ ...client, phone: e.target.value })}
              style={{ padding: "6px" }}
            />
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr",
              gap: "8px",
              marginBottom: "8px",
            }}
          >
            <input
              placeholder="Endereço (Rua, Número)"
              value={client.address}
              onChange={(e) =>
                setClient({ ...client, address: e.target.value })
              }
              style={{ padding: "6px" }}
            />
            <input
              placeholder="Bairro"
              value={client.barrio}
              onChange={(e) => setClient({ ...client, barrio: e.target.value })}
              style={{ padding: "6px" }}
            />
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <select
              value={payment.method}
              onChange={(e) =>
                setPayment({ ...payment, method: e.target.value })
              }
              style={{ padding: "6px" }}
            >
              <option value="PIX">PIX</option>
              <option value="CARTÃO">CARTÃO</option>
              <option value="DINHEIRO">DINHEIRO</option>
            </select>
            {payment.method === "DINHEIRO" && (
              <input
                placeholder="Troco para quanto?"
                value={payment.change}
                onChange={(e) =>
                  setPayment({
                    ...payment,
                    change: handleMoneyFormat(e.target.value),
                  })
                }
                style={{ padding: "6px", flex: 1 }}
              />
            )}
          </div>
        </div>
      </div>

      {/* SEÇÃO DA DIREITA: CARRINHO E IMPRESSÃO */}
      <div
        style={{
          width: "360px",
          borderLeft: "2px dashed #ccc",
          paddingLeft: "20px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h3>Carrinho Atual</h3>
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            border: "1px solid #eee",
            padding: "10px",
            background: "#fffcf5",
          }}
        >
          {items.length === 0 ? (
            <p style={{ color: "#999", textAlign: "center" }}>
              Nenhum item adicionado.
            </p>
          ) : (
            <ul style={{ listStyleType: "none", padding: 0, margin: 0 }}>
              {items.map((item) => (
                <li
                  key={item.id}
                  style={{
                    marginBottom: "10px",
                    borderBottom: "1px dashed #ddd",
                    paddingBottom: "5px",
                  }}
                >
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <strong>
                      ({item.qty}x) {item.name}
                    </strong>
                    <span>R$ {(item.price * item.qty).toFixed(2)}</span>
                  </div>
                  {item.details &&
                    item.details.map((d, idx) => (
                      <div
                        key={idx}
                        style={{
                          fontSize: "12px",
                          color: "#555",
                          paddingLeft: "10px",
                        }}
                      >
                        • {d}
                      </div>
                    ))}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div
          style={{
            padding: "15px",
            background: "#eee",
            marginTop: "10px",
            fontWeight: "bold",
            fontSize: "18px",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>TOTAL:</span>
          <span>R$ {total}</span>
        </div>
        <button
          onClick={handlePrintReal}
          disabled={items.length === 0}
          style={{
            width: "100%",
            padding: "15px",
            marginTop: "10px",
            backgroundColor: items.length === 0 ? "#ccc" : "#28a745",
            color: "#fff",
            border: "none",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: items.length === 0 ? "not-allowed" : "pointer",
            borderRadius: "4px",
          }}
        >
          🖨️ IMPRIMIR COMANDA REAL
        </button>
      </div>
    </div>
  );
}
