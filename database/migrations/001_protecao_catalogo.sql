BEGIN;

-- Garante que a extensão de normalização esteja disponível.
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Adiciona colunas para armazenar os nomes normalizados.
ALTER TABLE artistas
ADD COLUMN IF NOT EXISTS nome_normalizado TEXT;

ALTER TABLE albuns
ADD COLUMN IF NOT EXISTS titulo_normalizado TEXT;

-- Normaliza os nomes dos artistas.
CREATE OR REPLACE FUNCTION normalizar_artista()
RETURNS TRIGGER AS $$
BEGIN
    NEW.nome_normalizado :=
        lower(unaccent('unaccent', btrim(NEW.nome)));

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Normaliza os títulos dos álbuns.
CREATE OR REPLACE FUNCTION normalizar_album()
RETURNS TRIGGER AS $$
BEGIN
    NEW.titulo_normalizado :=
        lower(unaccent('unaccent', btrim(NEW.titulo)));

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Mantém os nomes normalizados atualizados.
DROP TRIGGER IF EXISTS trg_normalizar_artista ON artistas;

CREATE TRIGGER trg_normalizar_artista
BEFORE INSERT OR UPDATE OF nome
ON artistas
FOR EACH ROW
EXECUTE FUNCTION normalizar_artista();

DROP TRIGGER IF EXISTS trg_normalizar_album ON albuns;

CREATE TRIGGER trg_normalizar_album
BEFORE INSERT OR UPDATE OF titulo
ON albuns
FOR EACH ROW
EXECUTE FUNCTION normalizar_album();

-- Atualiza os registros que já existem.
UPDATE artistas SET nome = nome;
UPDATE albuns SET titulo = titulo;

-- Impede artistas duplicados após a normalização.
CREATE UNIQUE INDEX IF NOT EXISTS uq_artistas_nome_normalizado
ON artistas (nome_normalizado);

-- Impede álbuns duplicados para o mesmo artista.
CREATE UNIQUE INDEX IF NOT EXISTS uq_albuns_titulo_artista_normalizado
ON albuns (titulo_normalizado, artista_id);

COMMIT;
