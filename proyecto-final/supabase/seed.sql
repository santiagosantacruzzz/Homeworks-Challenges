-- Catálogo inicial de Las Tres SSS (generado con npm run seed)
insert into public.productos (nombre, categoria, descripcion, precio, unidad, paso, stock, vendidos) values
  ('Queso costeño', 'quesos', 'Salado, para arepa y patacón.', 11000, 'lb', 0.5, 40, 128),
  ('Queso doble crema', 'quesos', 'Se derrite parejo. El de las arepas rellenas.', 13500, 'lb', 0.5, 30, 96),
  ('Quesito fresco', 'quesos', 'Bloque de 250 g, del día.', 4500, 'und', 1, 50, 210),
  ('Cuajada', 'quesos', 'Con melao o sola.', 6000, 'und', 1, 25, 74),
  ('Mantequilla en bloque', 'quesos', 'Se corta al peso.', 9000, 'lb', 0.5, 20, 41),
  ('Kumis casero', 'quesos', 'Litro en bolsa.', 7500, 'litro', 1, 18, 55),
  ('Jamón de cerdo', 'carnes-frias', 'Tajado en la máquina, fino o grueso.', 14000, 'lb', 0.5, 22, 88),
  ('Mortadela', 'carnes-frias', 'La de los sánduches de la tienda.', 8500, 'lb', 0.5, 35, 160),
  ('Salami tajado', 'carnes-frias', 'Curado, para picadas.', 22000, 'lb', 0.5, 10, 23),
  ('Tocineta ahumada', 'carnes-frias', 'Tajada delgada.', 19000, 'lb', 0.5, 14, 37),
  ('Salchichón cervecero', 'embutidos', 'Barra de 450 g.', 9500, 'und', 1, 30, 142),
  ('Salchicha ranchera', 'embutidos', 'Paquete de 10 unidades.', 12500, 'paquete', 1, 26, 101),
  ('Chorizo santarrosano', 'embutidos', 'Seis chorizos, para asar.', 15000, 'paquete', 1, 16, 64),
  ('Butifarra', 'embutidos', 'Sarta de 12.', 10000, 'paquete', 1, 12, 19),
  ('Huevos AA rojos', 'huevos', 'Docena, del galpón de siempre.', 7800, 'docena', 1, 60, 230),
  ('Huevos de codorniz', 'huevos', 'Bandeja de 24.', 6500, 'paquete', 1, 15, 28),
  ('Arepas de maíz blanco', 'despensa', 'Paquete de 5.', 3500, 'paquete', 1, 45, 175),
  ('Pan tajado', 'despensa', 'Bolsa grande.', 6200, 'und', 1, 20, 58),
  ('Aceite de girasol', 'despensa', 'Botella de 1 litro.', 12900, 'litro', 1, 24, 33),
  ('Panela redonda', 'despensa', 'De trapiche, 500 g.', 3800, 'und', 1, 30, 47);

-- Después de registrarte en la app, conviértete en administrador:
-- update public.profiles set rol = 'admin'
--  where id = (select id from auth.users where email = 'TU_CORREO@uao.edu.co');
