import express, { Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { dbStore } from "./server/db";
import { 
  generateToken, 
  hashPassword, 
  verifyPassword, 
  authenticateJWT, 
  requireRole, 
  AuthenticatedRequest 
} from "./server/auth";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON parsing and URL encoding middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // ==========================================
  // API ROUTING
  // ==========================================

  // Authentication API
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { name, email, password, role, phone } = req.body;

      if (!name || !email || !password || !role || !phone) {
        return res.status(400).json({ error: "All fields are required." });
      }

      if (!["student", "tutor", "admin"].includes(role)) {
        return res.status(400).json({ error: "Invalid user role specified." });
      }

      const existingUser = await dbStore.users.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: "Email address is already registered." });
      }

      const passwordHash = await hashPassword(password);
      const newUser = await dbStore.users.create({
        name,
        email,
        role,
        phone,
        password: passwordHash
      });

      // Clear password from output
      const { password: _, ...userWithoutPassword } = newUser;
      const token = generateToken(newUser);

      res.status(201).json({
        message: "Registration successful.",
        token,
        user: userWithoutPassword
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to register user." });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
      }

      const user = await dbStore.users.findOne({ email });
      if (!user || !user.password) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      const isValid = await verifyPassword(password, user.password);
      if (!isValid) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      const token = generateToken(user);
      const { password: _, ...userWithoutPassword } = user;

      res.json({
        message: "Login successful.",
        token,
        user: userWithoutPassword
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to process login." });
    }
  });

  app.get("/api/auth/me", authenticateJWT, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const user = await dbStore.users.findOne({ id: req.user.id });
      if (!user) {
        return res.status(404).json({ error: "User profile not found." });
      }

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ error: "Internal server error." });
    }
  });

  app.put("/api/auth/profile", authenticateJWT, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const { name, phone, password } = req.body;

      if (!name || !phone) {
        return res.status(400).json({ error: "Name and phone number correspond to mandatory fields." });
      }

      const updateFields: any = { name, phone };
      if (password && password.trim() !== "") {
        updateFields.password = await hashPassword(password);
      }

      const updatedUser = await dbStore.users.update(req.user.id, updateFields);
      if (!updatedUser) {
        return res.status(404).json({ error: "Failed to update profile." });
      }

      const { password: _, ...userWithoutPassword } = updatedUser;
      res.json({
        message: "Profile updated successfully.",
        user: userWithoutPassword
      });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update profile." });
    }
  });

  // Tutors Search & Discover REST APIs
  app.get("/api/tutors", async (req, res) => {
    try {
      const { subject, area, city, pincode, teachingMode, minFees, maxFees } = req.query;

      const filterParams: any = {};
      if (subject) filterParams.subject = String(subject);
      if (area) filterParams.area = String(area);
      if (city) filterParams.city = String(city);
      if (pincode) filterParams.pincode = String(pincode);
      if (teachingMode) filterParams.teachingMode = String(teachingMode);
      if (minFees) filterParams.minFees = Number(minFees);
      if (maxFees) filterParams.maxFees = Number(maxFees);

      const tutorProfiles = await dbStore.tutors.search(filterParams);
      res.json(tutorProfiles);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch tutor listings." });
    }
  });

  // Get single tutor details page with profile and reviews
  app.get("/api/tutors/:id", async (req, res) => {
    try {
      const profile = await dbStore.tutors.findById(req.params.id);
      if (!profile) {
        return res.status(404).json({ error: "Tutor profile not found." });
      }

      // Find original user for details
      const tutorUser = await dbStore.users.findOne({ id: profile.userId });
      const reviews = await dbStore.reviews.findByTutorId(profile.userId);

      res.json({
        ...profile,
        tutorName: tutorUser ? tutorUser.name : "Unknown Tutor",
        tutorEmail: tutorUser ? tutorUser.email : "",
        tutorPhone: tutorUser ? tutorUser.phone : "",
        reviews
      });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to load tutor overview." });
    }
  });

  // Fetch or Update current Tutor's own profile
  app.get("/api/tutors/my-profile/view", authenticateJWT, requireRole(["tutor"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const profile = await dbStore.tutors.findOneByUserId(req.user.id);
      if (!profile) {
        return res.status(404).json({ error: "Tutor profile has not been configured yet." });
      }
      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ error: "Error retrieving profile." });
    }
  });

  app.post("/api/tutors/my-profile", authenticateJWT, requireRole(["tutor"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const {
        qualification,
        subjects,
        experience,
        fees,
        teachingMode,
        address,
        area,
        city,
        pincode,
        about,
        languages,
        availability,
        availabilityStatus,
        profileImage
      } = req.body;

      if (!qualification || !subjects || !experience || !fees || !teachingMode || !address || !area || !city || !pincode || !about || !languages || !availability) {
        return res.status(400).json({ error: "Please configure all mandatory tutor specifications profiles." });
      }

      const existingProfile = await dbStore.tutors.findOneByUserId(req.user.id);

      const payload = {
        userId: req.user.id,
        qualification,
        subjects: Array.isArray(subjects) ? subjects : String(subjects).split(",").map(s => s.trim()),
        experience: Number(experience),
        fees: Number(fees),
        teachingMode,
        address,
        area,
        city,
        pincode,
        about,
        languages: Array.isArray(languages) ? languages : String(languages).split(",").map(l => l.trim()),
        availability,
        availabilityStatus: availabilityStatus || "available",
        profileImage: profileImage || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=70"
      };

      let result;
      if (existingProfile) {
        result = await dbStore.tutors.updateByUserId(req.user.id, payload);
      } else {
        result = await dbStore.tutors.create(payload);
      }

      res.json({
        message: "Tutor profile recorded successfully.",
        profile: result
      });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to structure tutor profile." });
    }
  });

  // Status updates (tutor can set status available / busy)
  app.put("/api/tutors/my-profile/status", authenticateJWT, requireRole(["tutor"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const { availabilityStatus } = req.body;
      if (!availabilityStatus || !["available", "busy"].includes(availabilityStatus)) {
        return res.status(400).json({ error: "Invalid availability value." });
      }

      const updated = await dbStore.tutors.updateByUserId(req.user.id, { availabilityStatus });
      res.json({ message: "Status adjusted successfully.", profile: updated });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update availability status." });
    }
  });

  // Inquiry APIs
  app.post("/api/inquiries", authenticateJWT, requireRole(["student"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const { tutorId, subject, message } = req.body;

      if (!tutorId || !subject || !message) {
        return res.status(400).json({ error: "Tutor designation, subject and enquiry text are required." });
      }

      const student = await dbStore.users.findOne({ id: req.user.id });
      if (!student) {
        return res.status(404).json({ error: "Active student login missing." });
      }

      const result = await dbStore.inquiries.create({
        studentId: req.user.id,
        studentName: student.name,
        studentEmail: student.email,
        studentPhone: student.phone,
        tutorId,
        subject,
        message
      });

      res.status(201).json({
        message: "Your inquiry has been submitted successfully to the tutor.",
        inquiry: result
      });
    } catch (error: any) {
      res.status(500).json({ error: "Unable to lodge inquiry." });
    }
  });

  app.get("/api/inquiries/tutor", authenticateJWT, requireRole(["tutor"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const list = await dbStore.inquiries.findByTutorId(req.user.id);
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ error: "Unable to fetch student inquiries." });
    }
  });

  app.get("/api/inquiries/student", authenticateJWT, requireRole(["student"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const list = await dbStore.inquiries.findByStudentId(req.user.id);
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ error: "Unable to retrieve sent inquiries." });
    }
  });

  app.put("/api/inquiries/:id/status", authenticateJWT, requireRole(["tutor"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const { status } = req.body;

      if (!status || !["accepted", "rejected"].includes(status)) {
        return res.status(400).json({ error: "Status must be either 'accepted' or 'rejected'." });
      }

      // Check if inquiry belongs to this tutor
      const list = await dbStore.inquiries.findByTutorId(req.user.id);
      const exists = list.find(i => i._id === req.params.id);

      if (!exists) {
        return res.status(403).json({ error: "Access denied. Action belongs to alternative tutor accounts." });
      }

      const updated = await dbStore.inquiries.updateStatus(req.params.id, status);
      res.json({
        message: `Inquiry successfully ${status}.`,
        inquiry: updated
      });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update status." });
    }
  });

  // Reviews System
  app.post("/api/reviews", authenticateJWT, requireRole(["student"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const { tutorId, rating, comment } = req.body;

      if (!tutorId || !rating || !comment) {
        return res.status(400).json({ error: "Tutor reference, review text and numeric rating ratings are mandatory." });
      }

      const student = await dbStore.users.findOne({ id: req.user.id });
      if (!student) {
        return res.status(404).json({ error: "Student authorization expired." });
      }

      const result = await dbStore.reviews.create({
        studentId: req.user.id,
        studentName: student.name,
        tutorId,
        rating: Math.max(1, Math.min(5, Number(rating))),
        comment
      });

      res.status(201).json({
        message: "Review added successfully.",
        review: result
      });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to file evaluation review." });
    }
  });

  app.get("/api/reviews/:tutorId", async (req, res) => {
    try {
      const list = await dbStore.reviews.findByTutorId(req.params.tutorId);
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to extract tutor evaluations." });
    }
  });

  // Favorites System
  app.post("/api/favorites", authenticateJWT, requireRole(["student"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const { tutorId } = req.body;

      if (!tutorId) {
        return res.status(400).json({ error: "Tutor account ID required." });
      }

      const saved = await dbStore.favorites.add(req.user.id, tutorId);
      res.json({
        message: "Tutor saved to your favorites.",
        favorite: saved
      });
    } catch (error: any) {
      res.status(500).json({ error: "Unable to add tutor to favorite registers." });
    }
  });

  app.delete("/api/favorites/:tutorId", authenticateJWT, requireRole(["student"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      await dbStore.favorites.remove(req.user.id, req.params.tutorId);
      res.json({ message: "Tutor removed from your favorites." });
    } catch (error: any) {
      res.status(500).json({ error: "Unable to delete favorite profile." });
    }
  });

  app.get("/api/favorites", authenticateJWT, requireRole(["student"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const favs = await dbStore.favorites.getByStudentId(req.user.id);
      res.json(favs);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to collect saved tutors." });
    }
  });

  // ==========================================
  // STUDENT TUITION REQUIREMENT POSTINGS APIs
  // ==========================================
  app.post("/api/student-requirements", authenticateJWT, requireRole(["student"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const { subject, grade, budget, timing, area, city, pincode, notes, teachingMode } = req.body;

      if (!subject || !grade || !budget || !timing || !area || !city || !pincode) {
        return res.status(400).json({ error: "All student tuition requirements fields except notes are required." });
      }

      const student = await dbStore.users.findOne({ id: req.user.id });
      if (!student) {
        return res.status(404).json({ error: "Log-in student not found." });
      }

      const requirement = await dbStore.requirements.create({
        studentId: student._id,
        studentName: student.name,
        studentPhone: student.phone,
        studentEmail: student.email,
        subject,
        grade,
        budget: Number(budget),
        timing,
        area,
        city,
        pincode,
        teachingMode: teachingMode || "both",
        notes: notes || ""
      });

      res.status(201).json({
        message: "Tuition requirement post created successfully.",
        requirement
      });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to write tuition requirement." });
    }
  });

  app.get("/api/student-requirements/mine", authenticateJWT, requireRole(["student"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const list = await dbStore.requirements.findByStudentId(req.user.id);
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to load requirements." });
    }
  });

  app.delete("/api/student-requirements/:id", authenticateJWT, requireRole(["student"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const list = await dbStore.requirements.findByStudentId(req.user.id);
      const exists = list.find(r => r._id === req.params.id);

      if (!exists) {
        return res.status(403).json({ error: "Unauthorized or not found requirement." });
      }

      await dbStore.requirements.delete(req.params.id);
      res.json({ message: "Requirement post deleted successfully." });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to delete requirement." });
    }
  });

  app.get("/api/student-requirements/search", authenticateJWT, requireRole(["tutor"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const { subject, area, city, pincode, teachingMode } = req.query;

      const results = await dbStore.requirements.search({
        subject: subject ? String(subject) : undefined,
        area: area ? String(area) : undefined,
        city: city ? String(city) : undefined,
        pincode: pincode ? String(pincode) : undefined,
        teachingMode: teachingMode ? String(teachingMode) : undefined
      });

      res.json(results);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to find nearby tuition requirements." });
    }
  });

  // ==========================================
  // DEDICATED CHAT / MESSAGING SYSTEM APIs
  // ==========================================
  app.post("/api/messages", authenticateJWT, requireRole(["student", "tutor"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const { receiverId, text } = req.body;

      if (!receiverId || !text || text.trim() === "") {
        return res.status(400).json({ error: "Receiver and message text are mandatory." });
      }

      const senderUser = await dbStore.users.findOne({ id: req.user.id });
      const receiverUser = await dbStore.users.findOne({ id: receiverId });

      if (!senderUser || !receiverUser) {
        return res.status(404).json({ error: "Sender or receiver account not found." });
      }

      const msg = await dbStore.messages.create({
        senderId: senderUser._id,
        senderName: senderUser.name,
        senderRole: senderUser.role as "student" | "tutor",
        receiverId: receiverUser._id,
        receiverName: receiverUser.name,
        text: text.trim()
      });

      res.status(201).json(msg);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to send message." });
    }
  });

  app.get("/api/messages/conversations", authenticateJWT, requireRole(["student", "tutor"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const conversations = await dbStore.messages.getConversationsForUser(req.user.id);
      res.json(conversations);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to retrieve conversations." });
    }
  });

  app.get("/api/messages/history/:otherUserId", authenticateJWT, requireRole(["student", "tutor"]), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized." });
      const history = await dbStore.messages.getChatHistory(req.user.id, req.params.otherUserId);
      res.json(history);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to retrieve chat history." });
    }
  });

  // Admin APIs
  app.get("/api/admin/analytics", authenticateJWT, requireRole(["admin"]), async (req: AuthenticatedRequest, res) => {
    try {
      const users = await dbStore.users.findAll();
      const profiles = await dbStore.tutors.findAll();
      const inqCount = await dbStore.inquiries.countAll();

      const studentsCount = users.filter(u => u.role === "student").length;
      const tutorsCount = users.filter(u => u.role === "tutor").length;

      res.json({
        totalStudents: studentsCount,
        totalTutors: tutorsCount,
        totalInquiries: inqCount,
        totalProfilesFilled: profiles.length
      });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to gather dashboard statistics." });
    }
  });

  app.get("/api/admin/users", authenticateJWT, requireRole(["admin"]), async (req: AuthenticatedRequest, res) => {
    try {
      const users = await dbStore.users.findAll();
      const cleanUsers = users.map(u => {
        const { password: _, ...rest } = u;
        return rest;
      });
      res.json(cleanUsers);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to find registered profiles." });
    }
  });

  app.delete("/api/admin/users/:id", authenticateJWT, requireRole(["admin"]), async (req: AuthenticatedRequest, res) => {
    try {
      await dbStore.users.delete(req.params.id);
      res.json({ message: "User account and profile terminated successfully." });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to delete target user." });
    }
  });


  // ==========================================
  // VITE & STATIC FILES HANDLING MIDDLEWARE
  // ==========================================

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static frontend build
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FindMyTutor API server deployed on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Critical server startup failure:", error);
});
