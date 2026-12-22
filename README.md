# Capim

App de finanças pessoais (PWA, sem dependências): saldo, contas a pagar, parcelas, gastos fixos e quanto dá para gastar por dia até o próximo salário.

- `npm start` abre em http://localhost:5173
- `npm test` roda os testes das regras (Node 22+)

`core.js` tem as regras de negócio, `app.js` a interface, `icons.js` os ícones e a mascote. Os dados ficam no `localStorage` do aparelho; não há servidor nem login. Para instalar no celular, publique a pasta em qualquer hospedagem estática com HTTPS e use "Adicionar à tela de início".
