import sequelize from "../config/database.js";
import defineDocument from "./Document.js";
import defineDocumentShare from "./DocumentShare.js";

export const Document = defineDocument(sequelize);
export const DocumentShare = defineDocumentShare(sequelize);

Document.hasMany(DocumentShare, {
  foreignKey: { name: "documentId", allowNull: false },
  as: "shares",
  onDelete: "CASCADE",
  hooks: true
});
DocumentShare.belongsTo(Document, { foreignKey: "documentId", as: "document" });

export default sequelize;
