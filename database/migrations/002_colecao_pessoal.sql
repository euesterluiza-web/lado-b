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
