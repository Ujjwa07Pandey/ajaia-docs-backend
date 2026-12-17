import { DataTypes } from "sequelize";

export default function defineDocumentShare(sequelize) {
  return sequelize.define("DocumentShare", {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    documentId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    sharedWithEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: { isEmail: true }
    },
    permission: {
      type: DataTypes.ENUM("viewer", "editor"),
      allowNull: false,
      defaultValue: "viewer"
    }
  }, {
    tableName: "document_shares",
    timestamps: true,
    indexes: [{ unique: true, fields: ["documentId", "sharedWithEmail"] }]
  });
}
