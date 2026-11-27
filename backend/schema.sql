-- ============================================================
-- Schema do banco de dados: Reserva de Mesa - Ocean Blue
-- Banco: PostgreSQL
-- ============================================================

-- Remove tabelas existentes para recriação limpa
DROP TABLE IF EXISTS avaliacao_categorias CASCADE;
DROP TABLE IF EXISTS avaliacoes CASCADE;
DROP TABLE IF EXISTS reserva_mesas CASCADE;
DROP TABLE IF EXISTS reservas CASCADE;
DROP TABLE IF EXISTS mesas CASCADE;
DROP TABLE IF EXISTS clientes CASCADE;

-- ------------------------------------------------------------
-- TABELA: clientes
-- ------------------------------------------------------------
CREATE TABLE clientes (
    id         SERIAL PRIMARY KEY,
    nome       VARCHAR(150) NOT NULL,
    cpf        VARCHAR(14)  NOT NULL UNIQUE,  -- formato: 000.000.000-00
    email      VARCHAR(200),
    telefone   VARCHAR(20),
    criado_em  TIMESTAMP DEFAULT NOW()
);

-- ------------------------------------------------------------
-- TABELA: mesas
-- ------------------------------------------------------------
CREATE TABLE mesas (
    id       SERIAL PRIMARY KEY,
    numero   INTEGER NOT NULL UNIQUE,  -- número visível da mesa (1-23)
    lugares  INTEGER NOT NULL DEFAULT 4,
    pos_x    NUMERIC(8,3) NOT NULL,    -- posição X no mapa (%)
    pos_y    NUMERIC(8,3) NOT NULL,    -- posição Y no mapa (%)
    ativa    BOOLEAN DEFAULT TRUE      -- false = mesa fora de serviço
);

-- ------------------------------------------------------------
-- TABELA: reservas
-- ------------------------------------------------------------
CREATE TABLE reservas (
    id           SERIAL PRIMARY KEY,
    cliente_id   INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    data_reserva DATE    NOT NULL,
    horario      TIME,
    status       VARCHAR(20) NOT NULL DEFAULT 'confirmada'
                    CHECK (status IN ('confirmada', 'cancelada', 'concluida')),
    observacoes  TEXT,
    criado_em    TIMESTAMP DEFAULT NOW()
);

-- ------------------------------------------------------------
-- TABELA: reserva_mesas (relação N:N entre reservas e mesas)
-- ------------------------------------------------------------
CREATE TABLE reserva_mesas (
    reserva_id  INTEGER NOT NULL REFERENCES reservas(id) ON DELETE CASCADE,
    mesa_id     INTEGER NOT NULL REFERENCES mesas(id)    ON DELETE CASCADE,
    PRIMARY KEY (reserva_id, mesa_id)
);

-- ------------------------------------------------------------
-- TABELA: avaliacoes
-- ------------------------------------------------------------
CREATE TABLE avaliacoes (
    id          SERIAL PRIMARY KEY,
    cliente_id  INTEGER REFERENCES clientes(id) ON DELETE SET NULL,
    nome        VARCHAR(150) NOT NULL,
    iniciais    VARCHAR(5)   NOT NULL,
    nota        INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
    estrelas    INTEGER NOT NULL CHECK (estrelas BETWEEN 1 AND 5),
    titulo      VARCHAR(200) NOT NULL,
    texto       TEXT         NOT NULL,
    satisfeito  BOOLEAN DEFAULT TRUE,
    destaque    BOOLEAN DEFAULT FALSE,
    curtidas    INTEGER DEFAULT 0,
    data_avalia DATE DEFAULT CURRENT_DATE,
    criado_em   TIMESTAMP DEFAULT NOW()
);

-- ------------------------------------------------------------
-- TABELA: avaliacao_categorias (notas por categoria)
-- ------------------------------------------------------------
CREATE TABLE avaliacao_categorias (
    id             SERIAL PRIMARY KEY,
    avaliacao_id   INTEGER NOT NULL REFERENCES avaliacoes(id) ON DELETE CASCADE,
    categoria      VARCHAR(50) NOT NULL,  -- vaga, ar, comida, musica, bebida, atend
    nota           INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5)
);

-- ------------------------------------------------------------
-- ÍNDICES para melhorar performance
-- ------------------------------------------------------------
CREATE INDEX idx_reservas_data       ON reservas(data_reserva);
CREATE INDEX idx_reservas_cliente    ON reservas(cliente_id);
CREATE INDEX idx_reserva_mesas_mesa  ON reserva_mesas(mesa_id);
CREATE INDEX idx_avaliacoes_nota     ON avaliacoes(nota);
CREATE INDEX idx_clientes_cpf        ON clientes(cpf);

-- ------------------------------------------------------------
-- DADOS INICIAIS: Mesas do restaurante
-- ------------------------------------------------------------
INSERT INTO mesas (numero, lugares, pos_x, pos_y) VALUES
    (1,  8, 15.410, 20.300),
    (2,  8, 23.327, 19.909),
    (3,  4, 31.021, 19.714),
    (4,  4, 31.244, 42.936),
    (5,  4, 65.254, 42.741),
    (6,  4, 65.254, 65.963),
    (7,  4, 64.920, 77.866),
    (8,  4, 55.665, 78.256),
    (9,  4, 49.420, 75.524),
    (10, 4, 41.726, 78.061),
    (11, 4, 30.352, 74.939),
    (12, 4, 23.327, 74.549),
    (13, 4, 80.308, 16.982),
    (14, 4, 89.897, 17.568),
    (15, 4, 75.513, 27.325),
    (16, 4, 89.786, 34.155),
    (17, 4, 86.218, 47.034),
    (18, 4, 75.178, 47.229),
    (19, 4, 75.736, 58.937),
    (20, 4, 84.880, 58.742),
    (21, 4, 86.441, 70.060),
    (22, 4, 90.232, 84.111),
    (23, 4, 80.085, 84.891);
