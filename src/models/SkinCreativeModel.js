import { db } from "@/lib/db";

const mapCreativeRow = (row) => ({
    id: row.id,
    title: row.title,
    altText: row.alt_text || row.title || "",
    imageUrl: row.image_url,
    displayOrder: Number(row.display_order) || 1,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
});

const SkinCreativeModel = {
    async ensureTable() {
        try {
            await db.query("SELECT 1 FROM aesthetic_treatments LIMIT 1");
        } catch {
            const [legacy] = await db.query("SHOW TABLES LIKE 'skin_creatives'");
            if (legacy.length > 0) {
                await db.query("RENAME TABLE skin_creatives TO aesthetic_treatments");
            } else {
                await db.query(`
                    CREATE TABLE IF NOT EXISTS aesthetic_treatments (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        title VARCHAR(255) NOT NULL,
                        alt_text VARCHAR(255) NULL,
                        image_url VARCHAR(255) NOT NULL,
                        display_order INT DEFAULT 1,
                        is_active TINYINT(1) DEFAULT 1,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                        INDEX idx_display_order (display_order),
                        INDEX idx_is_active (is_active)
                    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
                `);
            }
        }
    },

    async getAll({ activeOnly = false, status = "all", search = null } = {}) {
        await this.ensureTable();
        let query = "SELECT * FROM aesthetic_treatments WHERE 1=1";
        const params = [];

        if (activeOnly || status === "active") {
            query += " AND is_active = 1";
        } else if (status === "hidden" || status === "inactive") {
            query += " AND is_active = 0";
        }

        if (search && search.trim()) {
            query += " AND (title LIKE ? OR alt_text LIKE ?)";
            const term = `%${search.trim()}%`;
            params.push(term, term);
        }

        query += " ORDER BY display_order ASC, id DESC";

        const [rows] = await db.query(query, params);
        return rows.map(mapCreativeRow);
    },

    async getActive() {
        return this.getAll({ activeOnly: true });
    },

    async getById(id) {
        await this.ensureTable();
        const [rows] = await db.query("SELECT * FROM aesthetic_treatments WHERE id = ? LIMIT 1", [id]);
        if (!rows || rows.length === 0) return null;
        return mapCreativeRow(rows[0]);
    },

    async create({ title, altText = "", imageUrl, displayOrder = null, isActive = true }) {
        await this.ensureTable();

        let order = displayOrder;
        if (order === null || order === undefined || isNaN(order)) {
            const [maxRow] = await db.query(
                "SELECT COALESCE(MAX(display_order), 0) + 1 AS next_order FROM aesthetic_treatments"
            );
            order = maxRow[0]?.next_order || 1;
        }

        const alt = (altText || title || "").trim();
        const finalTitle = (title || alt || "Aesthetic Treatment").trim();

        const [result] = await db.query(
            `INSERT INTO aesthetic_treatments (title, alt_text, image_url, display_order, is_active)
             VALUES (?, ?, ?, ?, ?)`,
            [finalTitle, alt || null, imageUrl, Number(order) || 1, isActive ? 1 : 0]
        );

        return this.getById(result.insertId);
    },

    async update(id, data) {
        await this.ensureTable();
        const existing = await this.getById(id);
        if (!existing) return null;

        const updatedTitle = data.title !== undefined ? data.title : existing.title;
        const updatedAlt =
            data.altText !== undefined || data.alt_text !== undefined
                ? (data.altText ?? data.alt_text)
                : existing.altText;
        const updatedImage = data.imageUrl !== undefined ? data.imageUrl : existing.imageUrl;
        const updatedOrder =
            data.displayOrder !== undefined && data.displayOrder !== null && !isNaN(Number(data.displayOrder))
                ? Number(data.displayOrder)
                : existing.displayOrder;
        const updatedActive =
            data.isActive !== undefined ? (data.isActive ? 1 : 0) : existing.isActive ? 1 : 0;

        await db.query(
            `UPDATE aesthetic_treatments
             SET title = ?, alt_text = ?, image_url = ?, display_order = ?, is_active = ?
             WHERE id = ?`,
            [updatedTitle, updatedAlt || null, updatedImage, updatedOrder, updatedActive, id]
        );

        return this.getById(id);
    },

    async updateStatus(id, isActive) {
        await this.ensureTable();
        const existing = await this.getById(id);
        if (!existing) return null;

        await db.query("UPDATE aesthetic_treatments SET is_active = ? WHERE id = ?", [isActive ? 1 : 0, id]);
        return this.getById(id);
    },

    async delete(id) {
        await this.ensureTable();
        const existing = await this.getById(id);
        if (!existing) return null;

        await db.query("DELETE FROM aesthetic_treatments WHERE id = ?", [id]);
        return existing;
    },
};

export default SkinCreativeModel;
