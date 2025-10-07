// script.js

// Função para calcular as peças do projeto baseado nas dimensões fornecidas
function calcularPecasProjeto(a, p, c, e) {
    // Exemplo de cálculo baseado no JSON fornecido
    const pecas = [
        {
            sequencia: 1,
            largura: p,
            comprimento: c - 2 * e,
            espessura: e,
            quantidade: 1
        },
        {
            sequencia: 2,
            largura: p,
            comprimento: c,
            espessura: e,
            quantidade: 2
        },
        {
            sequencia: 3,
            largura: p,
            comprimento: a,
            espessura: e,
            quantidade: 2
        },
        {
            sequencia: 4,
            largura: a + 2 * e,
            comprimento: c,
            espessura: 3, // Espessura fixa para esta peça
            quantidade: 1
        },
        {
            sequencia: 5,
            largura: (a - e) / 2,
            comprimento: p,
            espessura: e,
            quantidade: 3
        }
    ];
    
    return pecas;
}

// Função para calcular escala automática baseada na maior peça
function calcularEscalaAutomatica(pecas, larguraMaxima, alturaMaxima) {
    let maiorLargura = 0;
    let maiorComprimento = 0;
    
    // Encontrar a maior largura e comprimento entre todas as peças
    pecas.forEach(peca => {
        if (peca.largura > maiorLargura) maiorLargura = peca.largura;
        if (peca.comprimento > maiorComprimento) maiorComprimento = peca.comprimento;
    });
    
    // Calcular escalas para largura e comprimento
    const escalaLargura = (larguraMaxima * 0.8) / maiorLargura;
    const escalaComprimento = (alturaMaxima * 0.8) / maiorComprimento;
    
    // Usar a menor escala para garantir que caiba em ambas as dimensões
    return Math.min(escalaLargura, escalaComprimento, 0.5); // Escala mais conservadora
}

// Função para baixar projeto
function baixarProjeto(nomeProduto, buttonElement) {
    // Encontrar o card pai do botão clicado
    const card = buttonElement.closest('.product-card');
    
    // Obter valores dos inputs
    let a, p, c, e;
    
    if (nomeProduto === 'Sofá Moderno Arki') {
        a = parseFloat(card.querySelector('.sofa-altura').value) || 90;
        p = parseFloat(card.querySelector('.sofa-largura').value) || 200;
        c = parseFloat(card.querySelector('.sofa-comprimento').value) || 100;
        e = parseFloat(card.querySelector('.sofa-espessura').value) || 18;
    } else {
        // Para outros produtos, usar valores padrão
        const inputs = card.querySelectorAll('input[type="number"]');
        const select = card.querySelector('select');
        
        a = parseFloat(inputs[1].value) || 90;
        p = parseFloat(inputs[0].value) || 200;
        c = parseFloat(inputs[2].value) || 100;
        e = parseFloat(select.value) || 18;
    }
    
    // Validar se todos os valores foram fornecidos
    if (!a || !p || !c || !e) {
        alert('Por favor, preencha todas as dimensões antes de baixar o projeto.');
        return;
    }
    
    // Calcular as peças do projeto
    const pecas = calcularPecasProjeto(a, p, c, e);
    
    // Exibir modal com os detalhes do projeto
    exibirDetalhesProjeto(nomeProduto, pecas, a, p, c, e);
}

// Função para exibir os detalhes do projeto em um modal
function exibirDetalhesProjeto(nomeProduto, pecas, a, p, c, e) {
    // Atualizar o título do modal
    document.getElementById('projectName').textContent = 
        `${nomeProduto} - Dimensões: L=${p}cm, A=${a}cm, C=${c}cm, E=${e}mm`;
    
    // Limpar tabela anterior
    const tbody = document.getElementById('projectPieces');
    tbody.innerHTML = '';
    
    // Adicionar cada peça à tabela
    pecas.forEach(peca => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${peca.sequencia}</td>
            <td>${peca.largura.toFixed(1)}</td>
            <td>${peca.comprimento.toFixed(1)}</td>
            <td>${peca.espessura.toFixed(1)}</td>
            <td>${peca.quantidade}</td>
        `;
        tbody.appendChild(row);
    });
    
    // Armazenar dados para uso no PDF
    window.currentProjectData = {
        nomeProduto,
        pecas,
        dimensoes: { a, p, c, e }
    };
    
    // Exibir o modal
    const modal = new bootstrap.Modal(document.getElementById('projectModal'));
    modal.show();
}

// Função para gerar e baixar o PDF com plano de corte
function downloadProjectDetails() {
    if (!window.currentProjectData) {
        alert('Nenhum projeto carregado.');
        return;
    }

    const { nomeProduto, pecas, dimensoes } = window.currentProjectData;
    
    // Criar novo documento PDF em formato A4 horizontal para melhor aproveitamento
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
    });
    
    // Configurações iniciais
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;
    const areaUtilLargura = pageWidth - (2 * margin);
    const areaUtilAltura = pageHeight - (2 * margin);
    
    // Calcular escala automática
    const escala = calcularEscalaAutomatica(pecas, areaUtilLargura, areaUtilAltura);
    
    let yPosition = margin;
    let paginaAtual = 1;
    const totalPecas = pecas.length;
    
    // Cabeçalho da primeira página
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('PLANO DE CORTE - ARKIMOB', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Produto: ${nomeProduto}`, margin, yPosition);
    doc.text(`Data: ${new Date().toLocaleDateString()}`, pageWidth - margin, yPosition, { align: 'right' });
    yPosition += 5;
    
    doc.text(`Dimensões do Móvel: L=${dimensoes.p}cm x A=${dimensoes.a}cm x P=${dimensoes.c}cm`, margin, yPosition);
    doc.text(`Espessura: ${dimensoes.e}mm`, pageWidth - margin, yPosition, { align: 'right' });
    yPosition += 5;
    
    doc.text(`Escala do desenho: 1:${(1/escala).toFixed(0)}`, margin, yPosition);
    yPosition += 10;
    
    // Desenhar cada peça como em um plano de corte real
    pecas.forEach((peca, index) => {
        const larguraDesenho = peca.largura * escala;
        const comprimentoDesenho = peca.comprimento * escala;
        
        // Verificar se precisa de nova página
        if (yPosition + comprimentoDesenho + 30 > pageHeight - margin) {
            doc.addPage();
            paginaAtual++;
            yPosition = margin;
            
            // Cabeçalho das páginas seguintes
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text(`PLANO DE CORTE - ${nomeProduto} (Continuação)`, pageWidth / 2, yPosition, { align: 'center' });
            yPosition += 15;
        }
        
        // Desenhar a peça como um retângulo
        const xCentro = pageWidth / 2;
        const xDesenho = xCentro - (larguraDesenho / 2);
        
        // Contorno principal da peça (mais espesso)
        doc.setDrawColor(0);
        doc.setLineWidth(0.5);
        doc.rect(xDesenho, yPosition, larguraDesenho, comprimentoDesenho);
        
        // Linhas de centro mais finas
        doc.setDrawColor(150);
        doc.setLineWidth(0.2);
        doc.line(xCentro, yPosition, xCentro, yPosition + comprimentoDesenho); // Vertical
        doc.line(xDesenho, yPosition + comprimentoDesenho/2, xDesenho + larguraDesenho, yPosition + comprimentoDesenho/2); // Horizontal
        
        // Informações no CENTRO da peça (como solicitado)
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        
        // Medidas principais no centro
        const textoPrincipal = `${peca.largura} x ${peca.comprimento} mm`;
        const textoPrincipalWidth = doc.getTextWidth(textoPrincipal);
        
        // Espessura abaixo das medidas principais
        const textoEspessura = `E: ${peca.espessura}mm`;
        const textoEspessuraWidth = doc.getTextWidth(textoEspessura);
        
        // Identificação da peça
        const textoIdentificacao = `Peça ${peca.sequencia}`;
        const textoIdentificacaoWidth = doc.getTextWidth(textoIdentificacao);
        
        // Quantidade
        const textoQuantidade = `Qtd: ${peca.quantidade}`;
        const textoQuantidadeWidth = doc.getTextWidth(textoQuantidade);
        
        // Calcular posições centrais
        const centroY = yPosition + comprimentoDesenho / 2;
        
        // Fundo branco para melhor legibilidade
        doc.setFillColor(255, 255, 255);
        const alturaTexto = 16;
        const larguraMaxTexto = Math.max(textoPrincipalWidth, textoEspessuraWidth, textoIdentificacaoWidth, textoQuantidadeWidth) + 4;
        doc.rect(xCentro - larguraMaxTexto/2, centroY - alturaTexto/2, larguraMaxTexto, alturaTexto);
        
        // Textos centralizados
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text(textoPrincipal, xCentro, centroY - 4, { align: 'center' });
        
        doc.setFontSize(8);
        doc.text(textoEspessura, xCentro, centroY + 1, { align: 'center' });
        
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.text(textoIdentificacao, xCentro, centroY + 6, { align: 'center' });
        doc.text(textoQuantidade, xCentro, centroY + 10, { align: 'center' });
        
        // Medidas nas bordas (opcionais, para referência)
        doc.setFontSize(6);
        doc.setFont('helvetica', 'italic');
        doc.text(`${peca.largura}mm`, xCentro, yPosition - 2, { align: 'center' }); // Topo
        doc.text(`${peca.comprimento}mm`, xDesenho - 3, centroY, { align: 'right', angle: 90 }); // Esquerda
        
        yPosition += comprimentoDesenho + 20; // Espaço entre peças
    });
    
    // Rodapé em todas as páginas
    const totalPaginas = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPaginas; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.text(`Página ${i} de ${totalPaginas} - ArkiMob Móveis Projetados`, 
                pageWidth / 2, pageHeight - 5, { align: 'center' });
    }
    
    // Resumo na última página
    doc.setPage(totalPaginas);
    yPosition += 10;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('RESUMO DAS PEÇAS:', margin, yPosition);
    yPosition += 6;
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    
    pecas.forEach(peca => {
        if (yPosition > pageHeight - 15) {
            doc.addPage();
            yPosition = margin;
        }
        
        doc.text(`Peça ${peca.sequencia}: ${peca.largura} x ${peca.comprimento} x ${peca.espessura} mm (${peca.quantidade} unidade${peca.quantidade > 1 ? 's' : ''})`, 
                margin + 5, yPosition);
        yPosition += 4;
    });
    
    // Baixar o PDF
    const nomeArquivo = `Plano_Corte_${nomeProduto.replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`;
    doc.save(nomeArquivo);
}

// Função para encomendar
function encomendar(nomeProduto) {
    alert(`Função "Encomendar" para ${nomeProduto} será implementada em breve!`);
    // Aqui será implementada a lógica para encomendar o produto
}

// Smooth scroll para links internos
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Navbar background on scroll
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (navbar && window.scrollY > 50) {
            navbar.classList.add('navbar-scrolled');
        } else if (navbar) {
            navbar.classList.remove('navbar-scrolled');
        }
    });
});