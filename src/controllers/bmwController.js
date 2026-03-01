const pool = require("../db");

exports.health = async (req, res) => {
  try {
    const r = await pool.query("select now() as now");
    res.json({ ok: true, db_time: r.rows[0].now });
  } catch (e) {
    console.error("DB error:", e.message);
    res.status(500).json({ ok: false, error: e.message });
  }
};

exports.getAllChassis = async (req, res) => {
  try {
    const r = await pool.query(
      `select id, code, series, year_start, year_end
       from chassis
       order by year_start nulls last, code`
    );
    res.json(r.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getAllEngines = async (req, res) => {
  try {
    const r = await pool.query(
      `select id, code, fuel_type, displacement
       from engines
       order by code`
    );
    res.json(r.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getPartsByChassis = async (req, res) => {
  const { code } = req.params;
  const { engine, category, q } = req.query;

  const params = [code];
  let idx = 2;
  let where = `where c.code = $1`;

  if (engine) {
    params.push(engine);
    where += ` and e.code = $${idx++}`;
  }
  if (category) {
    params.push(category);
    where += ` and p.category = $${idx++}`;
  }
  if (q) {
    params.push(`%${q}%`);
    where += ` and (p.oem_number ilike $${idx} or p.description ilike $${idx})`;
    idx++;
  }

  const sql = `
    select distinct
      p.oem_number,
      p.description,
      p.brand,
      p.category,
      p.shopify_handle
    from parts p
    join fitment f on f.part_id = p.id
    join chassis c on c.id = f.chassis_id
    left join engines e on e.id = f.engine_id
    ${where}
    order by p.category nulls last, p.oem_number
    limit 200
  `;

  try {
    const r = await pool.query(sql, params);
    res.json(r.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
};