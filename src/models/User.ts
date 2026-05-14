// import mongoose from "mongoose";

// const UserSchema = new mongoose.Schema({
//   username: { type: String, unique: true },
//   password: String,

//   proExpires: Date,

//   activeDeviceId: String,   // 🔥 идэвхтэй device
//   switchCount: { type: Number, default: 0 },
//   switchDate: String,       // YYYY-MM-DD
// });

// export default mongoose.models.User ||
//   mongoose.model("User", UserSchema);


import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, unique: true, sparse: true },
    email: { type: String, unique: true, sparse: true },
    password: { type: String, required: true },

    proExpires: Date,

    emailVerified: { type: Boolean, default: false },

    activeDeviceId: String,
    switchDate: String,
    switchCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);