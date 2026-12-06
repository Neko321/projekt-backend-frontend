const {
  mysqlTable: defineTable,
  int: integerColumn,
  varchar: textColumn,
  mysqlEnum: enumColumn,
  datetime: dateTimeColumn,
  timestamp: timestampColumn,
  uniqueIndex: uniqueKeyIndex,
  index: lookupIndex
} = require("drizzle-orm/mysql-core");

const userTable = defineTable("users", {
  id: integerColumn("id").autoincrement().primaryKey(),
  name: textColumn("name", { length: 120 }).notNull(),
  email: textColumn("email", { length: 190 }).notNull(),
  password: textColumn("password", { length: 255 }).notNull(),
  role: enumColumn("role", ["visitor", "admin"]).notNull().default("visitor"),
  createdAt: timestampColumn("created_at").defaultNow().notNull()
}, (columns) => ({
  emailUnique: uniqueKeyIndex("users_email_unique").on(columns.email)
}));

const classTable = defineTable("lessons", {
  id: integerColumn("id").autoincrement().primaryKey(),
  subject: textColumn("subject", { length: 120 }).notNull(),
  teacher: textColumn("teacher", { length: 120 }).notNull(),
  room: textColumn("room", { length: 80 }).notNull(),
  startTime: dateTimeColumn("start_time").notNull(),
  endTime: dateTimeColumn("end_time").notNull(),
  capacity: integerColumn("capacity").notNull(),
  createdAt: timestampColumn("created_at").defaultNow().notNull()
}, (columns) => ({
  roomIndex: lookupIndex("lessons_room_idx").on(columns.room),
  startIndex: lookupIndex("lessons_start_idx").on(columns.startTime)
}));

const signupTable = defineTable("registrations", {
  id: integerColumn("id").autoincrement().primaryKey(),
  userId: integerColumn("user_id").notNull().references(() => userTable.id, { onDelete: "cascade" }),
  lessonId: integerColumn("lesson_id").notNull().references(() => classTable.id, { onDelete: "cascade" }),
  createdAt: timestampColumn("created_at").defaultNow().notNull()
}, (columns) => ({
  userLessonUnique: uniqueKeyIndex("registrations_user_lesson_unique").on(columns.userId, columns.lessonId),
  lessonIndex: lookupIndex("registrations_lesson_idx").on(columns.lessonId)
}));

module.exports = { users: userTable, lessons: classTable, registrations: signupTable };
