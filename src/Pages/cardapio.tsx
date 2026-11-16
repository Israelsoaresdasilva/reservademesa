import React, { useState } from 'react';

export interface Prato {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  categoria: string;
}

const PRATOS_INICIAIS: Prato[] = [
  { id: '1', nome: 'Camarão na Moranga', descricao: 'Camarões frescos ao molho cremoso de requeijão servidos na moranga.', preco: 120.00, categoria: 'Principais' },
  { id: '2', nome: 'Picanha à Parmegiana', descricao: 'Corte noble empanado, coberto com molho de tomate caseiro e queijo gratinado.', preco: 140.00, categoria: 'Principais' },
  { id: '3', nome: 'Salmão Grelhado com Ervas', descricao: 'Filé de salmão fresco com crosta de ervas finas, acompanhado de legumes.', preco: 98.00, categoria: 'Peixes' },
  { id: '4', nome: 'Risoto de Funghi', descricao: 'Arroz arbóreo cremoso com mix de cogumelos frescos e trufas.', preco: 85.00, categoria: 'Massas & Risotos' },
  { id: '5', nome: 'Petit Gâteau', descricao: 'Bolinho de chocolate com interior cremoso acompanhado de sorvete de creme.', preco: 28.00, categoria: 'Sobremesas' },
];

interface CardapioProps {
  onSelecionarPrato?: (prato: Prato) => void;
  pratoSelecionado?: Prato | null;
}

export function CardapioPage({ onSelecionarPrato, pratoSelecionado }: CardapioProps) {
  const [filtro, setFiltro] = useState<string>('Todos');

  const categorias = ['Todos', 'Principais', 'Peixes', 'Massas & Risotos', 'Sobremesas'];
  const pratosFiltrados = filtro === 'Todos' ? PRATOS_INICIAIS : PRATOS_INICIAIS.filter(p => p.categoria === filtro);

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', color: '#fff', minHeight: '100vh', overflowY: 'auto' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', textAlign: 'center', color: '#f39c12' }}>Cardápio do Restaurante</h1>
      <p style={{ textAlign: 'center', color: '#aaa', marginBottom: '2rem' }}>Escolha seus pratos favoritos para acompanhar sua reserva</p>

      {/* Filtros */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {categorias.map(cat => (
          <button
            key={cat}
            onClick={() => setFiltro(cat)}
            style={{
              padding: '0.5rem 1.2rem',
              borderRadius: '20px',
              border: 'none',
              background: filtro === cat ? '#f39c12' : '#2c3e50',
              color: '#fff',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Lista de Pratos */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {pratosFiltrados.map(prato => {
          const selecionado = pratoSelecionado?.id === prato.id;
          return (
            <div key={prato.id} style={{ background: '#1e293b', borderRadius: '12px', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: selecionado ? '2px solid #2ecc71' : '1px solid #334155' }}>
              <div>
                <span style={{ fontSize: '0.75rem', background: '#334155', padding: '0.2rem 0.6rem', borderRadius: '4px', color: '#38bdf8' }}>{prato.categoria}</span>
                <h3 style={{ margin: '0.8rem 0 0.4rem 0', fontSize: '1.25rem' }}>{prato.nome}</h3>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1rem' }}>{prato.descricao}</p>
              </div>
              <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#2ecc71', marginBottom: '1rem' }}>
                  R$ {prato.preco.toFixed(2)}
                </div>
                {onSelecionarPrato && (
                  <button
                    onClick={() => onSelecionarPrato(prato)}
                    style={{
                      width: '100%',
                      padding: '0.6rem',
                      borderRadius: '8px',
                      border: 'none',
                      background: selecionado ? '#2ecc71' : '#3b82f6',
                      color: '#fff',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    {selecionado ? 'Prato Selecionado ✓' : 'Selecionar para a Reserva'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
