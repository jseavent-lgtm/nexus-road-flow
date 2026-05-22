const { Client } = require('@notionhq/client');

// Inicializa a conexão usando a variável de ambiente segura da Vercel
const notion = new Client({
    auth: process.env.NOTION_TOKEN
});

const PAGE_ID = '3678b69b0efc802ab3b2e3059a221e70';

module.exports = async (req, res) => {
    // Configuração de CORS para permitir requisições seguras
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    try {
        // Busca os blocos filhos da página do Manifesto
        const response = await notion.blocks.children.list({
            block_id: PAGE_ID,
            page_size: 100,
        });

        // Filtra e organiza apenas os blocos de texto e títulos relevantes
        const dadosFormatados = response.results.map(block => {
            let texto = '';
            if (block.type === 'heading_1' && block.heading_1.rich_text.length > 0) {
                texto = block.heading_1.rich_text[0].plain_text;
                return { type: 'h1', text: texto };
            } 
            if (block.type === 'paragraph' && block.paragraph.rich_text.length > 0) {
                texto = block.paragraph.rich_text[0].plain_text;
                return { type: 'p', text: texto };
            }
            return null;
        }).filter(item => item !== null);

        // Retorna a resposta de sucesso em formato JSON
        res.status(200).json(dadosFormatados);

    } catch (error) {
        res.status(500).json({ error: "Erro na conexão com o Notion", details: error.message });
    }
};