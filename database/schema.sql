-- Habilita a busca de textos ignorando acentos.
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Armazena os usuários cadastrados no Lado B.
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    papel VARCHAR(20) NOT NULL DEFAULT 'ouvinte'
        CHECK (papel IN ('ouvinte', 'administrador')),
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Armazena os artistas presentes no catálogo musical.
CREATE TABLE artistas (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL UNIQUE,
    nome_normalizado TEXT
);

-- Armazena os álbuns disponíveis no catálogo.
CREATE TABLE albuns (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    artista_id INTEGER NOT NULL,
    ano INTEGER CHECK (ano BETWEEN 1900 AND 2100),
    genero VARCHAR(100),
    capa_url TEXT,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    usuario_id INTEGER,
    titulo_normalizado TEXT,

    CONSTRAINT fk_albuns_artistas
        FOREIGN KEY (artista_id)
        REFERENCES artistas(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_albuns_usuarios
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE SET NULL
);



-- Normaliza nomes e títulos para proteger o catálogo contra duplicatas.
CREATE OR REPLACE FUNCTION normalizar_artista()
RETURNS TRIGGER AS $$
BEGIN
    NEW.nome_normalizado :=
        lower(unaccent('unaccent', btrim(NEW.nome)));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION normalizar_album()
RETURNS TRIGGER AS $$
BEGIN
    NEW.titulo_normalizado :=
        lower(unaccent('unaccent', btrim(NEW.titulo)));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_normalizar_artista
BEFORE INSERT OR UPDATE OF nome
ON artistas
FOR EACH ROW
EXECUTE FUNCTION normalizar_artista();

CREATE TRIGGER trg_normalizar_album
BEFORE INSERT OR UPDATE OF titulo
ON albuns
FOR EACH ROW
EXECUTE FUNCTION normalizar_album();

CREATE UNIQUE INDEX uq_artistas_nome_normalizado
ON artistas (nome_normalizado);

CREATE UNIQUE INDEX uq_albuns_titulo_artista_normalizado
ON albuns (titulo_normalizado, artista_id);

CREATE INDEX idx_albuns_usuario
ON albuns(usuario_id);

-- Registra cada audição realizada por um usuário.
CREATE TABLE escutas (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    album_id INTEGER NOT NULL,
    data_escuta TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    observacao TEXT,

    CONSTRAINT fk_escutas_usuarios
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_escutas_albuns
        FOREIGN KEY (album_id)
        REFERENCES albuns(id)
        ON DELETE RESTRICT
);
-- Armazena as avaliações pessoais dos álbuns.
CREATE TABLE avaliacoes (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    album_id INTEGER NOT NULL,
    nota INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
    comentario TEXT,
    criada_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_avaliacoes_usuarios
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_avaliacoes_albuns
        FOREIGN KEY (album_id)
        REFERENCES albuns(id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_avaliacao_usuario_album
        UNIQUE (usuario_id, album_id)
);

-- Armazena os álbuns salvos na coleção pessoal de cada usuário.
CREATE TABLE colecao (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    album_id INTEGER NOT NULL,
    salvo_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_colecao_usuarios
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_colecao_albuns
        FOREIGN KEY (album_id)
        REFERENCES albuns(id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_colecao_usuario_album
        UNIQUE (usuario_id, album_id)
);
