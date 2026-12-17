import { DataTypes } from "sequelize";

export default function defineDocument(sequelize) {
  return sequelize.define("Document", {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: "Untitled Document"
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    fileName: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    fileType: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    fileSize: {
      type: DataTypes.BIGINT,
      allowNull: true
    },
    storagePath: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    ownerEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: { isEmail: true }
    }
  }, {
    tableName: "documents",
    timestamps: true,
    indexes: [{ fields: ["ownerEmail"] }, { fields: ["createdAt"] }]
  });
}
