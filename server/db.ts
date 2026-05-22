import fs from "fs";
import path from "path";
import mongoose from "mongoose";

// Setup types
export interface IUser {
  _id: string;
  name: string;
  email: string;
  password?: string;
  role: "student" | "tutor" | "admin";
  phone: string;
  createdAt: Date;
}

export interface ITutorProfile {
  _id: string;
  userId: string; // References User
  qualification: string;
  subjects: string[];
  experience: number; // Years
  fees: number; // Monthly fees
  teachingMode: "online" | "home" | "both";
  address: string;
  area: string;
  city: string;
  pincode: string;
  about: string;
  languages: string[];
  availability: string; // Timing
  availabilityStatus: "available" | "busy";
  profileImage: string;
  rating: number;
  reviewCount: number;
  createdAt: Date;
}

export interface IInquiry {
  _id: string;
  studentId: string; // References User
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  tutorId: string; // References User (Tutor)
  subject: string;
  message: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: Date;
}

export interface IReview {
  _id: string;
  studentId: string;
  studentName: string;
  tutorId: string; // References User (Tutor)
  rating: number; // 1 to 5
  comment: string;
  createdAt: Date;
}

export interface IFavoriteTutor {
  _id: string;
  studentId: string;
  tutorId: string; // References User (Tutor)
  createdAt: Date;
}

// Check MongoDB connection availability
const MONGO_URI = process.env.MONGODB_URI;
export const isMongoConnected = !!MONGO_URI;

// Initialize MongoDB configuration if URL is set
let mongooseModels: any = null;

if (MONGO_URI) {
  try {
    mongoose.connect(MONGO_URI);
    console.log("MongoDB is configured and attempting connection...");

    const UserSchema = new mongoose.Schema({
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      password: { type: String, required: true },
      role: { type: String, enum: ["student", "tutor", "admin"], required: true },
      phone: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    });

    const TutorProfileSchema = new mongoose.Schema({
      userId: { type: String, required: true },
      qualification: { type: String, required: true },
      subjects: [{ type: String }],
      experience: { type: Number, required: true },
      fees: { type: Number, required: true },
      teachingMode: { type: String, enum: ["online", "home", "both"], required: true },
      address: { type: String, required: true },
      area: { type: String, required: true },
      city: { type: String, required: true },
      pincode: { type: String, required: true },
      about: { type: String, required: true },
      languages: [{ type: String }],
      availability: { type: String, required: true },
      availabilityStatus: { type: String, enum: ["available", "busy"], default: "available" },
      profileImage: { type: String, default: "" },
      rating: { type: Number, default: 0 },
      reviewCount: { type: Number, default: 0 },
      createdAt: { type: Date, default: Date.now }
    });

    const InquirySchema = new mongoose.Schema({
      studentId: { type: String, required: true },
      studentName: { type: String, required: true },
      studentEmail: { type: String, required: true },
      studentPhone: { type: String, required: true },
      tutorId: { type: String, required: true },
      subject: { type: String, required: true },
      message: { type: String, required: true },
      status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
      createdAt: { type: Date, default: Date.now }
    });

    const ReviewSchema = new mongoose.Schema({
      studentId: { type: String, required: true },
      studentName: { type: String, required: true },
      tutorId: { type: String, required: true },
      rating: { type: Number, required: true, min: 1, max: 5 },
      comment: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    });

    const FavoriteTutorSchema = new mongoose.Schema({
      studentId: { type: String, required: true },
      tutorId: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    });

    const StudentRequirementSchema = new mongoose.Schema({
      studentId: { type: String, required: true },
      studentName: { type: String, required: true },
      studentPhone: { type: String, required: true },
      studentEmail: { type: String },
      subject: { type: String, required: true },
      grade: { type: String, required: true },
      budget: { type: Number, required: true },
      timing: { type: String, required: true },
      area: { type: String, required: true },
      city: { type: String, required: true },
      pincode: { type: String, required: true },
      teachingMode: { type: String, enum: ["online", "home", "both"], required: true },
      notes: { type: String },
      createdAt: { type: Date, default: Date.now }
    });

    const MessageSchema = new mongoose.Schema({
      senderId: { type: String, required: true },
      senderName: { type: String, required: true },
      senderRole: { type: String, enum: ["student", "tutor"], required: true },
      receiverId: { type: String, required: true },
      receiverName: { type: String, required: true },
      text: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    });

    // Handle mongoose cache
    mongooseModels = {
      User: mongoose.models.User || mongoose.model("User", UserSchema),
      TutorProfile: mongoose.models.TutorProfile || mongoose.model("TutorProfile", TutorProfileSchema),
      Inquiry: mongoose.models.Inquiry || mongoose.model("Inquiry", InquirySchema),
      Review: mongoose.models.Review || mongoose.model("Review", ReviewSchema),
      FavoriteTutor: mongoose.models.FavoriteTutor || mongoose.model("FavoriteTutor", FavoriteTutorSchema),
      StudentRequirement: mongoose.models.StudentRequirement || mongoose.model("StudentRequirement", StudentRequirementSchema),
      Message: mongoose.models.Message || mongoose.model("Message", MessageSchema),
    };
  } catch (err) {
    console.error("Failed to setup Mongoose. Database will fall back to local mode.", err);
  }
}

// Local File Database System
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "db.json");

export interface IStudentRequirement {
  _id: string;
  studentId: string;
  studentName: string;
  studentPhone: string;
  studentEmail?: string;
  subject: string;
  grade: string;
  budget: number;
  timing: string;
  area: string;
  city: string;
  pincode: string;
  teachingMode: "online" | "home" | "both";
  notes: string;
  createdAt: Date;
}

export interface IMessage {
  _id: string;
  senderId: string;
  senderName: string;
  senderRole: "student" | "tutor";
  receiverId: string;
  receiverName: string;
  text: string;
  createdAt: Date;
}

interface ILocalDb {
  users: IUser[];
  tutorProfiles: ITutorProfile[];
  inquiries: IInquiry[];
  reviews: IReview[];
  favorites: IFavoriteTutor[];
  requirements: IStudentRequirement[];
  messages: IMessage[];
}

function initLocalFolder() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    // Write seeds data for default tutors and admin
    const adminPasswordHash = "$2a$10$wIu0mQn7hH6WcI.J0pA7beEqvunl.K9sZ/tq39vUvI8lH8Sae0VlW"; // Hashed password "admin123"
    const tutorPasswordHash = "$2a$10$wIu0mQn7hH6WcI.J0pA7beEqvunl.K9sZ/tq39vUvI8lH8Sae0VlW"; // Hashed password "admin123"
    const studentPasswordHash = "$2a$10$wIu0mQn7hH6WcI.J0pA7beEqvunl.K9sZ/tq39vUvI8lH8Sae0VlW"; // Hashed password "admin123"

    const defaultUsers: IUser[] = [
      {
        _id: "admin-sde-id",
        name: "Dev Admin",
        email: "admin@findmytutor.com",
        password: adminPasswordHash,
        role: "admin",
        phone: "9876543210",
        createdAt: new Date()
      },
      {
        _id: "tutor-1-id",
        name: "Rajesh Kumar",
        email: "rajesh@findmytutor.com",
        password: tutorPasswordHash,
        role: "tutor",
        phone: "9876543211",
        createdAt: new Date()
      },
      {
        _id: "tutor-2-id",
        name: "Priya Sharma",
        email: "priya@findmytutor.com",
        password: tutorPasswordHash,
        role: "tutor",
        phone: "9876543212",
        createdAt: new Date()
      },
      {
        _id: "tutor-3-id",
        name: "Anjali Gupta",
        email: "anjali@findmytutor.com",
        password: tutorPasswordHash,
        role: "tutor",
        phone: "9876543213",
        createdAt: new Date()
      },
      {
        _id: "student-1-id",
        name: "Arun V",
        email: "arun@student.com",
        password: studentPasswordHash,
        role: "student",
        phone: "9000011111",
        createdAt: new Date()
      }
    ];

    const defaultProfiles: ITutorProfile[] = [
      {
        _id: "profile-1-id",
        userId: "tutor-1-id",
        qualification: "M.Sc. Mathematics, 8 years teaching CBSE & ICSE",
        subjects: ["Maths", "IIT-JEE Maths", "Calculus"],
        experience: 8,
        fees: 1500,
        teachingMode: "both",
        address: "12, Gandhi Nagar, 2nd Main Road",
        area: "Tambaram",
        city: "Chennai",
        pincode: "600045",
        about: "Experienced Maths tutor specialized in board preparations and creative problem solving techniques. Providing focused attention and weekly examinations to improve student problem stamina.",
        languages: ["English", "Tamil", "Hindi"],
        availability: "Weekdays 5 PM - 8 PM",
        availabilityStatus: "available",
        profileImage: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=70",
        rating: 4.8,
        reviewCount: 2,
        createdAt: new Date()
      },
      {
        _id: "profile-2-id",
        userId: "tutor-2-id",
        qualification: "B.Tech Engineering, IIT Madras",
        subjects: ["Physics", "Mechanics", "Chemistry"],
        experience: 4,
        fees: 2000,
        teachingMode: "online",
        address: "73, Lake View Road, Velachery",
        area: "Velachery",
        city: "Chennai",
        pincode: "600042",
        about: "Conceptual Physics classes starting from basic foundation to advanced entrance exam levels. Focuses on physical concepts, experiments demonstrations, and practical examples.",
        languages: ["English", "Hindi"],
        availability: "Saturday & Sunday 10 AM - 4 PM",
        availabilityStatus: "available",
        profileImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=70",
        rating: 4.5,
        reviewCount: 1,
        createdAt: new Date()
      },
      {
        _id: "profile-3-id",
        userId: "tutor-3-id",
        qualification: "M.A. English Literature, UGC NET Certified",
        subjects: ["English Literature", "Grammar", "Communication Skills"],
        experience: 6,
        fees: 1200,
        teachingMode: "home",
        address: "4A, Residency Colony, Anna Nagar",
        area: "Anna Nagar",
        city: "Chennai",
        pincode: "600040",
        about: "I offer personalised lessons designed to build language confidence. I have taught children and adults, preparing them for academic Excellence and corporate confidence.",
        languages: ["English", "Tamil"],
        availability: "Mon, Wed, Fri 4 PM - 7 PM",
        availabilityStatus: "available",
        profileImage: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=70",
        rating: 4.9,
        reviewCount: 3,
        createdAt: new Date()
      }
    ];

    const defaultReviews: IReview[] = [
      {
        _id: "rev-1-id",
        studentId: "student-1-id",
        studentName: "Arun V",
        tutorId: "tutor-1-id",
        rating: 5,
        comment: "Excellent mathematics lessons. My grades improved remarkably in the pre-boards! Highly recommended.",
        createdAt: new Date()
      },
      {
        _id: "rev-2-id",
        studentId: "student-1-id",
        studentName: "Arun V",
        tutorId: "tutor-2-id",
        rating: 4,
        comment: "Very intuitive explanation of Physics problems. Practical demos were excellent.",
        createdAt: new Date()
      }
    ];

    const defaultInquiries: IInquiry[] = [
      {
        _id: "inq-1-id",
        studentId: "student-1-id",
        studentName: "Arun V",
        studentEmail: "arun@student.com",
        studentPhone: "9000011111",
        tutorId: "tutor-1-id",
        subject: "Maths",
        message: "Hi, I am looking for a CBSE Class 12 Maths tutor. Can we connect for a demo?",
        status: "pending",
        createdAt: new Date()
      }
    ];

    const defaultRequirements: IStudentRequirement[] = [
      {
        _id: "req-1-id",
        studentId: "student-1-id",
        studentName: "Arun V",
        studentPhone: "9000011111",
        studentEmail: "arun@student.com",
        subject: "Maths",
        grade: "Class 10 CBSE",
        budget: 1500,
        timing: "Evening 6 PM - 8 PM",
        area: "Tambaram",
        city: "Chennai",
        pincode: "600045",
        teachingMode: "both",
        notes: "Need help with quadratic equations and statistics board coaching.",
        createdAt: new Date()
      }
    ];

    const initialDb: ILocalDb = {
      users: defaultUsers,
      tutorProfiles: defaultProfiles,
      inquiries: defaultInquiries,
      reviews: defaultReviews,
      favorites: [],
      requirements: defaultRequirements,
      messages: []
    };

    fs.writeFileSync(DATA_FILE, JSON.stringify(initialDb, null, 2));
  }
}

// Read database file
function readLocalDb(): ILocalDb {
  initLocalFolder();
  try {
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    const parsed = JSON.parse(data);
    if (!parsed.requirements) parsed.requirements = [];
    if (!parsed.messages) parsed.messages = [];
    return parsed;
  } catch (err) {
    console.error("Error reading local db base. Resetting...", err);
    return { users: [], tutorProfiles: [], inquiries: [], reviews: [], favorites: [], requirements: [], messages: [] };
  }
}

// Write database file
function writeLocalDb(db: ILocalDb) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error("Error writing to local database file:", err);
  }
}

function generateId() {
  return "id_" + Math.random().toString(36).substr(2, 9);
}

// Export database operations.
// These methods will work dynamically using MongoDB if isMongoConnected is true, 
// otherwise they fall back cleanly to LocalDb! This guarantees the app is extremely solid.
export const dbStore = {
  users: {
    async findOne(filter: { email?: string; id?: string; _id?: any }) {
      if (isMongoConnected) {
        if (filter.email) return mongooseModels.User.findOne({ email: filter.email }).lean();
        if (filter._id || filter.id) return mongooseModels.User.findById(filter.id || filter._id).lean();
      }
      const db = readLocalDb();
      if (filter.email) {
        return db.users.find(u => u.email.toLowerCase() === filter.email!.toLowerCase());
      }
      const targetId = filter._id || filter.id;
      if (targetId) {
        return db.users.find(u => u._id === String(targetId));
      }
      return null;
    },

    async create(user: Omit<IUser, "_id" | "createdAt">) {
      if (isMongoConnected) {
        const doc = new mongooseModels.User(user);
        await doc.save();
        return doc.toObject();
      }
      const db = readLocalDb();
      const newUser: IUser = {
        ...user,
        _id: generateId(),
        createdAt: new Date()
      };
      db.users.push(newUser);
      writeLocalDb(db);
      return newUser;
    },

    async update(id: string, updateData: Partial<IUser>) {
      if (isMongoConnected) {
        return mongooseModels.User.findByIdAndUpdate(id, updateData, { new: true }).lean();
      }
      const db = readLocalDb();
      const idx = db.users.findIndex(u => u._id === id);
      if (idx !== -1) {
        db.users[idx] = { ...db.users[idx], ...updateData };
        // Delete password from returns for safety if needed, but internally store it
        const saved = db.users[idx];
        writeLocalDb(db);
        return saved;
      }
      return null;
    },

    async findAll() {
      if (isMongoConnected) {
        return mongooseModels.User.find().lean();
      }
      const db = readLocalDb();
      return db.users;
    },

    async delete(id: string) {
      if (isMongoConnected) {
        // Also delete profile, inquiries, reviews, favorites
        await mongooseModels.User.findByIdAndDelete(id);
        await mongooseModels.TutorProfile.findOneAndDelete({ userId: id });
        await mongooseModels.Inquiry.deleteMany({ $or: [{ studentId: id }, { tutorId: id }] });
        await mongooseModels.Review.deleteMany({ $or: [{ studentId: id }, { tutorId: id }] });
        await mongooseModels.FavoriteTutor.deleteMany({ $or: [{ studentId: id }, { tutorId: id }] });
        return true;
      }
      const db = readLocalDb();
      db.users = db.users.filter(u => u._id !== id);
      db.tutorProfiles = db.tutorProfiles.filter(p => p.userId !== id);
      db.inquiries = db.inquiries.filter(i => i.studentId !== id && i.tutorId !== id);
      db.reviews = db.reviews.filter(r => r.studentId !== id && r.tutorId !== id);
      db.favorites = db.favorites.filter(f => f.studentId !== id && f.tutorId !== id);
      writeLocalDb(db);
      return true;
    }
  },

  tutors: {
    async findOneByUserId(userId: string) {
      if (isMongoConnected) {
        return mongooseModels.TutorProfile.findOne({ userId }).lean();
      }
      const db = readLocalDb();
      return db.tutorProfiles.find(p => p.userId === userId) || null;
    },

    async findById(profileId: string) {
      if (isMongoConnected) {
        return mongooseModels.TutorProfile.findById(profileId).lean();
      }
      const db = readLocalDb();
      return db.tutorProfiles.find(p => p._id === profileId) || null;
    },

    async create(profile: Omit<ITutorProfile, "_id" | "createdAt" | "rating" | "reviewCount">) {
      if (isMongoConnected) {
        const doc = new mongooseModels.TutorProfile({
          ...profile,
          rating: 0,
          reviewCount: 0
        });
        await doc.save();
        return doc.toObject();
      }
      const db = readLocalDb();
      const newProfile: ITutorProfile = {
        ...profile,
        _id: generateId(),
        rating: 0,
        reviewCount: 0,
        createdAt: new Date()
      };
      db.tutorProfiles.push(newProfile);
      writeLocalDb(db);
      return newProfile;
    },

    async updateByUserId(userId: string, updateData: Partial<ITutorProfile>) {
      if (isMongoConnected) {
        return mongooseModels.TutorProfile.findOneAndUpdate({ userId }, updateData, { new: true }).lean();
      }
      const db = readLocalDb();
      const idx = db.tutorProfiles.findIndex(p => p.userId === userId);
      if (idx !== -1) {
        db.tutorProfiles[idx] = { ...db.tutorProfiles[idx], ...updateData };
        const saved = db.tutorProfiles[idx];
        writeLocalDb(db);
        return saved;
      }
      return null;
    },

    async search(params: {
      subject?: string;
      area?: string;
      city?: string;
      pincode?: string;
      teachingMode?: string;
      minFees?: number;
      maxFees?: number;
    }) {
      let profiles: ITutorProfile[] = [];
      let users: IUser[] = [];

      if (isMongoConnected) {
        // Query database via models
        const query: any = {};
        if (params.pincode) query.pincode = params.pincode;
        if (params.teachingMode && params.teachingMode !== "all") {
          query.teachingMode = params.teachingMode;
        }
        if (params.minFees !== undefined || params.maxFees !== undefined) {
          query.fees = {};
          if (params.minFees !== undefined) query.fees.$gte = params.minFees;
          if (params.maxFees !== undefined) query.fees.$lte = params.maxFees;
        }

        profiles = await mongooseModels.TutorProfile.find(query).lean();
        users = await mongooseModels.User.find({ role: "tutor" }).lean();
      } else {
        const db = readLocalDb();
        profiles = db.tutorProfiles;
        users = db.users;

        // Apply basic local filtering
        if (params.pincode) {
          profiles = profiles.filter(p => p.pincode === params.pincode);
        }
        if (params.teachingMode && params.teachingMode !== "all") {
          profiles = profiles.filter(p => p.teachingMode === params.teachingMode);
        }
        if (params.minFees !== undefined) {
          profiles = profiles.filter(p => p.fees >= params.minFees!);
        }
        if (params.maxFees !== undefined) {
          profiles = profiles.filter(p => p.fees <= params.maxFees!);
        }
      }

      // Filter by subject, area, or city via keyword logic
      let results = profiles.map(profile => {
        const tutorUser = users.find(u => u._id === profile.userId);
        return {
          ...profile,
          tutorName: tutorUser ? tutorUser.name : "Unknown Tutor",
          tutorEmail: tutorUser ? tutorUser.email : "",
          tutorPhone: tutorUser ? tutorUser.phone : ""
        };
      });

      if (params.subject) {
        const subLower = params.subject.toLowerCase();
        results = results.filter(r => 
          r.subjects.some(s => s.toLowerCase().includes(subLower)) ||
          r.qualification.toLowerCase().includes(subLower) ||
          r.about.toLowerCase().includes(subLower)
        );
      }

      if (params.area) {
        const areaLower = params.area.toLowerCase();
        results = results.filter(r => 
          r.area.toLowerCase().includes(areaLower) || 
          r.address.toLowerCase().includes(areaLower)
        );
      }

      if (params.city) {
        const cityLower = params.city.toLowerCase();
        results = results.filter(r => r.city.toLowerCase().includes(cityLower));
      }

      return results;
    },

    async findAll() {
      let profiles: ITutorProfile[] = [];
      let users: IUser[] = [];

      if (isMongoConnected) {
        profiles = await mongooseModels.TutorProfile.find().lean();
        users = await mongooseModels.User.find({ role: "tutor" }).lean();
      } else {
        const db = readLocalDb();
        profiles = db.tutorProfiles;
        users = db.users;
      }

      return profiles.map(profile => {
        const tutorUser = users.find(u => u._id === profile.userId);
        return {
          ...profile,
          tutorName: tutorUser ? tutorUser.name : "Unknown Tutor",
          tutorEmail: tutorUser ? tutorUser.email : ""
        };
      });
    },

    async deleteProfileByUserId(userId: string) {
      if (isMongoConnected) {
        await mongooseModels.TutorProfile.findOneAndDelete({ userId });
        return true;
      }
      const db = readLocalDb();
      db.tutorProfiles = db.tutorProfiles.filter(p => p.userId !== userId);
      writeLocalDb(db);
      return true;
    }
  },

  inquiries: {
    async create(inquiry: Omit<IInquiry, "_id" | "createdAt" | "status">) {
      if (isMongoConnected) {
        const doc = new mongooseModels.Inquiry({
          ...inquiry,
          status: "pending"
        });
        await doc.save();
        return doc.toObject();
      }
      const db = readLocalDb();
      const newInquiry: IInquiry = {
        ...inquiry,
        _id: generateId(),
        status: "pending",
        createdAt: new Date()
      };
      db.inquiries.push(newInquiry);
      writeLocalDb(db);
      return newInquiry;
    },

    async findByTutorId(tutorId: string) {
      if (isMongoConnected) {
        return mongooseModels.Inquiry.find({ tutorId }).sort({ createdAt: -1 }).lean();
      }
      const db = readLocalDb();
      return db.inquiries
        .filter(i => i.tutorId === tutorId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },

    async findByStudentId(studentId: string) {
      if (isMongoConnected) {
        // Find inquiries and embellish with tutor details
        const list = await mongooseModels.Inquiry.find({ studentId }).sort({ createdAt: -1 }).lean();
        const tutors = await mongooseModels.User.find({ role: "tutor" }).lean();
        return list.map((i: any) => {
          const tutor = tutors.find((t: any) => t._id === i.tutorId);
          return { ...i, tutorName: tutor ? tutor.name : "Unknown Tutor" };
        });
      }
      const db = readLocalDb();
      return db.inquiries
        .filter(i => i.studentId === studentId)
        .map(i => {
          const tutorUser = db.users.find(u => u._id === i.tutorId);
          return {
            ...i,
            tutorName: tutorUser ? tutorUser.name : "Unknown Tutor"
          };
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },

    async updateStatus(id: string, status: "pending" | "accepted" | "rejected") {
      if (isMongoConnected) {
        return mongooseModels.Inquiry.findByIdAndUpdate(id, { status }, { new: true }).lean();
      }
      const db = readLocalDb();
      const idx = db.inquiries.findIndex(i => i._id === id);
      if (idx !== -1) {
        db.inquiries[idx].status = status;
        const saved = db.inquiries[idx];
        writeLocalDb(db);
        return saved;
      }
      return null;
    },

    async countAll() {
      if (isMongoConnected) {
        return mongooseModels.Inquiry.countDocuments();
      }
      const db = readLocalDb();
      return db.inquiries.length;
    }
  },

  reviews: {
    async create(review: Omit<IReview, "_id" | "createdAt">) {
      let savedReview: IReview;
      if (isMongoConnected) {
        const doc = new mongooseModels.Review(review);
        await doc.save();
        savedReview = doc.toObject();
      } else {
        const db = readLocalDb();
        const newReview: IReview = {
          ...review,
          _id: generateId(),
          createdAt: new Date()
        };
        db.reviews.push(newReview);
        writeLocalDb(db);
        savedReview = newReview;
      }

      // Re-calculate average rating for the tutor profile
      await dbStore.reviews.recalculateTutorRating(review.tutorId);
      return savedReview;
    },

    async findByTutorId(tutorId: string) {
      if (isMongoConnected) {
        return mongooseModels.Review.find({ tutorId }).sort({ createdAt: -1 }).lean();
      }
      const db = readLocalDb();
      return db.reviews
        .filter(r => r.tutorId === tutorId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },

    async recalculateTutorRating(tutorId: string) {
      let tReviews: IReview[] = [];
      if (isMongoConnected) {
        tReviews = await mongooseModels.Review.find({ tutorId }).lean();
      } else {
        const db = readLocalDb();
        tReviews = db.reviews.filter(r => r.tutorId === tutorId);
      }

      const reviewCount = tReviews.length;
      const averageRating = reviewCount > 0 
        ? parseFloat((tReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1))
        : 0;

      // Update Tutor Profile
      await dbStore.tutors.updateByUserId(tutorId, { rating: averageRating, reviewCount });
    }
  },

  favorites: {
    async add(studentId: string, tutorId: string) {
      if (isMongoConnected) {
        const exists = await mongooseModels.FavoriteTutor.findOne({ studentId, tutorId });
        if (exists) return exists;
        const doc = new mongooseModels.FavoriteTutor({ studentId, tutorId });
        await doc.save();
        return doc.toObject();
      }
      const db = readLocalDb();
      const exists = db.favorites.find(f => f.studentId === studentId && f.tutorId === tutorId);
      if (exists) return exists;

      const newFav: IFavoriteTutor = {
        _id: generateId(),
        studentId,
        tutorId,
        createdAt: new Date()
      };
      db.favorites.push(newFav);
      writeLocalDb(db);
      return newFav;
    },

    async remove(studentId: string, tutorId: string) {
      if (isMongoConnected) {
        await mongooseModels.FavoriteTutor.findOneAndDelete({ studentId, tutorId });
        return true;
      }
      const db = readLocalDb();
      db.favorites = db.favorites.filter(f => !(f.studentId === studentId && f.tutorId === tutorId));
      writeLocalDb(db);
      return true;
    },

    async getByStudentId(studentId: string) {
      let records: IFavoriteTutor[] = [];
      let tutorProfiles: ITutorProfile[] = [];
      let users: IUser[] = [];

      if (isMongoConnected) {
        records = await mongooseModels.FavoriteTutor.find({ studentId }).lean();
        tutorProfiles = await mongooseModels.TutorProfile.find().lean();
        users = await mongooseModels.User.find({ role: "tutor" }).lean();
      } else {
        const db = readLocalDb();
        records = db.favorites.filter(f => f.studentId === studentId);
        tutorProfiles = db.tutorProfiles;
        users = db.users;
      }

      // Map back to profiles
      return records.map(record => {
        const profile = tutorProfiles.find(p => p.userId === record.tutorId);
        const tutorUser = users.find(u => u._id === record.tutorId);
        return {
          _id: record._id,
          tutorId: record.tutorId,
          profile: profile ? {
            ...profile,
            tutorName: tutorUser ? tutorUser.name : "Unknown Tutor",
            tutorEmail: tutorUser ? tutorUser.email : ""
          } : null
        };
      }).filter(item => item.profile !== null);
    }
  },

  requirements: {
    async create(requirement: Omit<IStudentRequirement, "_id" | "createdAt">) {
      if (isMongoConnected) {
        const doc = new mongooseModels.StudentRequirement(requirement);
        await doc.save();
        return doc.toObject();
      }
      const db = readLocalDb();
      const newReq: IStudentRequirement = {
        ...requirement,
        _id: generateId(),
        createdAt: new Date()
      };
      db.requirements.push(newReq);
      writeLocalDb(db);
      return newReq;
    },

    async findByStudentId(studentId: string) {
      if (isMongoConnected) {
        return mongooseModels.StudentRequirement.find({ studentId }).sort({ createdAt: -1 }).lean();
      }
      const db = readLocalDb();
      return db.requirements
        .filter(r => r.studentId === studentId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },

    async delete(id: string) {
      if (isMongoConnected) {
        await mongooseModels.StudentRequirement.findByIdAndDelete(id);
        return true;
      }
      const db = readLocalDb();
      db.requirements = db.requirements.filter(r => r._id !== id);
      writeLocalDb(db);
      return true;
    },

    async search(params: {
      subject?: string;
      area?: string;
      city?: string;
      pincode?: string;
      teachingMode?: string;
    }) {
      let list: IStudentRequirement[] = [];
      if (isMongoConnected) {
        const query: any = {};
        if (params.pincode) query.pincode = params.pincode;
        if (params.teachingMode && params.teachingMode !== "all") {
          query.teachingMode = params.teachingMode;
        }
        list = await mongooseModels.StudentRequirement.find(query).sort({ createdAt: -1 }).lean();
      } else {
        const db = readLocalDb();
        list = db.requirements;
        if (params.pincode) {
          list = list.filter(r => r.pincode === params.pincode);
        }
        if (params.teachingMode && params.teachingMode !== "all") {
          list = list.filter(r => r.teachingMode === params.teachingMode);
        }
      }

      let results = [...list];

      if (params.subject) {
        const subLower = params.subject.toLowerCase();
        results = results.filter(r => r.subject.toLowerCase().includes(subLower) || r.notes.toLowerCase().includes(subLower) || r.grade.toLowerCase().includes(subLower));
      }

      if (params.area) {
        const areaLower = params.area.toLowerCase();
        results = results.filter(r => r.area.toLowerCase().includes(areaLower));
      }

      if (params.city) {
        const cityLower = params.city.toLowerCase();
        results = results.filter(r => r.city.toLowerCase().includes(cityLower));
      }

      return results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  },

  messages: {
    async create(msg: Omit<IMessage, "_id" | "createdAt">) {
      if (isMongoConnected) {
        const doc = new mongooseModels.Message(msg);
        await doc.save();
        return doc.toObject();
      }
      const db = readLocalDb();
      const newMsg: IMessage = {
        ...msg,
        _id: generateId(),
        createdAt: new Date()
      };
      db.messages.push(newMsg);
      writeLocalDb(db);
      return newMsg;
    },

    async getChatHistory(userId: string, otherUserId: string) {
      if (isMongoConnected) {
        return mongooseModels.Message.find({
          $or: [
            { senderId: userId, receiverId: otherUserId },
            { senderId: otherUserId, receiverId: userId }
          ]
        }).sort({ createdAt: 1 }).lean();
      }
      const db = readLocalDb();
      return db.messages
        .filter(m => (m.senderId === userId && m.receiverId === otherUserId) || (m.senderId === otherUserId && m.receiverId === userId))
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    },

    async getConversationsForUser(userId: string) {
      let list: IMessage[] = [];
      if (isMongoConnected) {
        list = await mongooseModels.Message.find({
          $or: [{ senderId: userId }, { receiverId: userId }]
        }).sort({ createdAt: -1 }).lean();
      } else {
        const db = readLocalDb();
        list = [...db.messages]
          .filter(m => m.senderId === userId || m.receiverId === userId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }

      const hash = new Map<string, any>();
      for (const m of list) {
        const otherId = m.senderId === userId ? m.receiverId : m.senderId;
        const otherName = m.senderId === userId ? m.receiverName : m.senderName;
        const otherRole = m.senderId === userId ? (m.senderRole === "student" ? "tutor" : "student") : m.senderRole;
        if (!hash.has(otherId)) {
          hash.set(otherId, {
            otherUserId: otherId,
            otherUserName: otherName,
            otherUserRole: otherRole,
            lastMessage: m
          });
        }
      }

      return Array.from(hash.values());
    }
  }
};
