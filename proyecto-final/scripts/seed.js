// Genera supabase/seed.sql desde src/helpers/catalog.js  ->  npm run seed
import { writeFileSync } from "node:fs";
import { SEED_PRODUCTS } from "../src/helpers/catalog.js";

const q = (s) => (s == null ? "null" : `'${String(s).replace(/'/g, "''")}'`);
const rows = SEED_PRODUCTS.map(
  (p) =>
    `  (${q(p.nombre)}, ${q(p.categoria)}, ${q(p.descripcion)}, ${p.precio}, ${q(p.unidad)}, ${p.paso}, ${p.stock}, ${p.vendidos})`
);

const sql = `-- Catálogo inicial de Las Tres SSS (generado con npm run seed)
insert into public.productos (nombre, categoria, descripcion, precio, unidad, paso, stock, vendidos) values
${rows.join(",\n")};

-- Después de registrarte en la app, conviértete en administrador:
-- update public.profiles set rol = 'admin'
--  where id = (select id from auth.users where email = 'TU_CORREO@uao.edu.co');
`;
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log(`seed.sql con ${SEED_PRODUCTS.length} productos`);
