USE CafeteriaUnapec;
GO

-- Crear tabla Campus
CREATE TABLE Campus (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Descripcion NVARCHAR(100) NOT NULL,
    Estado BIT NOT NULL DEFAULT 1
);
GO

-- Insertar campus de ejemplo
INSERT INTO Campus (Descripcion, Estado)
VALUES
    ('Campus Santo Domingo', 1),
    ('Campus Santiago', 1),
    ('Campus La Vega', 0);
GO
