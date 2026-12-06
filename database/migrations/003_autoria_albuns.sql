-- Registra quem adicionou cada álbum ao catálogo compartilhado.
ALTER TABLE albuns
ADD COLUMN usuario_id INTEGER;

ALTER TABLE albuns
ADD CONSTRAINT fk_albuns_usuarios
FOREIGN KEY (usuario_id)
REFERENCES usuarios(id)
ON DELETE SET NULL;

CREATE INDEX idx_albuns_usuario
ON albuns(usuario_id);
