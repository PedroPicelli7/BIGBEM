# Big Bem Restaurante · site de demonstração

Proposta de site para um restaurante de chapas e porções em Americana-SP, pensado **primeiro para o celular**. É uma demonstração: o cardápio e os preços vêm do cardápio online do Big Bem (pede.kcms.app, consultado em 09/12/2026); endereço, pagamento e reserva são ilustrativos. Marmitex e adicionais ficaram de fora porque são de entrega.

## O que tem
- **Abertura** com a chapa na tábua ilustrada e animada (vapor, queijo, brilho).
- **Do fogo à mesa**: o preparo em 4 passos.
- **Cardápio** real em abas (Parmegianas, Na tábua, Pratos BIG, Porções, Saladas, Bebidas), com preço, botão **+** e, nos pratos para dividir, para quantos serve.
- **Pedido antecipado** (simulado): sacola → Pix simulado → código `BB-XXXX` → “Cheguei” → na chapa → pronto.
- **Reserva de mesa**: só dias e horários de funcionamento, segunda fechado, aviso para grupos acima de 20 pessoas; termina com a mensagem pronta para o WhatsApp.

## Trocar para outro restaurante
Tudo o que muda fica em `js/config.js`: nome, endereço, Instagram, horários, categorias e pratos.

**WhatsApp:** fica vazio no repositório. Antes de mandar o link ao restaurante, preencha `whatsapp: '55DDDNUMERO'` em `js/config.js`. Com ele vazio, a reserva mostra “Copiar mensagem”.

## Rodar
```bash
npm run serve        # http://localhost:8080
npm test             # testes de regras (node:test)
npm run e2e          # testes no navegador (Playwright)
```

## Estrutura
- `index.html`, `css/style.css`
- `js/config.js` dados · `js/money.js` valores · `js/cart.js` sacola · `js/reserve.js` reservas e mensagens · `js/order.js` etapas do pedido
- `js/art.js` ilustrações SVG · `js/app.js` página · `js/motion.js` animações (desligam com “reduzir movimento”)
- `docs/superpowers/` documento do projeto e plano

## Como seria o sistema real
Pagamento Pix/cartão por um gateway (ex.: Mercado Pago), um pequeno servidor com pedidos e status e um painel da cozinha num tablet (pago → cliente chegou → na chapa → pronto). Reservas podem começar só pelo WhatsApp.
