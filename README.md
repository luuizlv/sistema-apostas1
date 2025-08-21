# Hermes Planilha - Sistema de Gerenciamento de Apostas

Um sistema moderno e completo para gerenciar apostas esportivas, construído com Next.js, React e Material-UI.

![Next.js](https://img.shields.io/badge/Next.js-15.5.0-black)
![React](https://img.shields.io/badge/React-19.1.1-blue)
![Material-UI](https://img.shields.io/badge/Material--UI-7.3.1-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 🎯 Características

- **Interface Moderna**: Design responsivo com tema OLED escuro
- **Gerenciamento Completo**: Registre e acompanhe todas suas apostas
- **Cálculos Automáticos**: ROI e lucro/perda calculados automaticamente
- **Filtros Inteligentes**: Filtre por mês, casa de apostas, tipo de aposta
- **Links Diretos**: Acesso rápido às principais casas de apostas brasileiras
- **Multiplataforma**: Acesse de qualquer dispositivo através do navegador
- **Segurança**: Sistema de autenticação integrado

## 🚀 Funcionalidades

### Principais Recursos
- ✅ Cadastro de apostas com informações detalhadas
- ✅ Dashboard com estatísticas em tempo real
- ✅ Indicadores coloridos de lucro/perda
- ✅ Filtros por período (dia, semana, mês)
- ✅ Links diretos para casas de apostas
- ✅ Tema escuro moderno (OLED)
- ✅ Design responsivo para mobile e desktop

### Casas de Apostas Suportadas
- Bet365
- Betano
- Sportingbet
- KTO
- Betfair
- 1xBet
- Rivalo
- E muitas outras...

## 🛠️ Tecnologias Utilizadas

### Frontend
- **Next.js 15.5.0** - Framework React para produção
- **React 19.1.1** - Biblioteca para interfaces de usuário
- **Material-UI 7.3.1** - Componentes de interface moderna
- **Emotion** - Styling CSS-in-JS

### Backend
- **Replit Database** - Banco de dados em nuvem
- **Replit Auth** - Sistema de autenticação
- **PostgreSQL** - Banco relacional para dados persistentes

### Ferramentas
- **ESLint** - Linting de código
- **Date-fns** - Manipulação de datas
- **Recharts** - Gráficos e visualizações

## 📦 Instalação

### Pré-requisitos
- Node.js 18+ 
- npm ou yarn

### Passos para Instalação

1. Clone o repositório:
```bash
git clone https://github.com/seu-usuario/hermes-planilha.git
cd hermes-planilha
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env.local
```

4. Execute em modo desenvolvimento:
```bash
npm run dev
```

5. Acesse `http://localhost:3000` no seu navegador

## 🔧 Configuração

### Variáveis de Ambiente
Crie um arquivo `.env.local` com:

```env
DATABASE_URL=sua_url_do_banco
REPLIT_DB_URL=sua_url_replit_db
NODE_ENV=development
```

### Configuração do Banco
O projeto suporta tanto Replit Database quanto PostgreSQL. Configure conforme sua preferência no arquivo de configuração.

## 📱 Como Usar

1. **Acesse o sistema** através do link compartilhado
2. **Faça login** com sua conta
3. **Registre uma aposta** preenchendo o formulário
4. **Acompanhe estatísticas** no dashboard
5. **Use os filtros** para analisar períodos específicos
6. **Acesse casas de apostas** através dos links diretos

## 🚀 Deploy

### Replit (Recomendado)
1. Fork este repositório no Replit
2. Configure as variáveis de ambiente
3. Execute o projeto
4. Compartilhe o link gerado

### Vercel
```bash
npm run build
vercel --prod
```

### Netlify
```bash
npm run build
npm run export
# Deploy da pasta out/
```

## 🤝 Contribuição

Contribuições são sempre bem-vindas! Siga estes passos:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👨‍💻 Autor

Desenvolvido com ❤️ para a comunidade de apostadores brasileiros.

## 📞 Suporte

- Abra uma [issue](https://github.com/seu-usuario/hermes-planilha/issues) para reportar bugs
- Sugestões de melhorias são sempre bem-vindas
- Entre em contato para dúvidas sobre implementação

---

⭐ Se este projeto te ajudou, deixe uma estrela no repositório!
