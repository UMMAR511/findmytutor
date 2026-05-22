export interface User {
  _id: string;
  name: string;
  email: string;
  role: "student" | "tutor" | "admin";
  phone: string;
  createdAt: string | Date;
}

export interface TutorProfile {
  _id: string;
  userId: string;
  qualification: string;
  subjects: string[];
  experience: number;
  fees: number;
  teachingMode: "online" | "home" | "both";
  address: string;
  area: string;
  city: string;
  pincode: string;
  about: string;
  languages: string[];
  availability: string;
  availabilityStatus: "available" | "busy";
  profileImage: string;
  rating: number;
  reviewCount: number;
  createdAt: string | Date;
  tutorName?: string;
  tutorEmail?: string;
  tutorPhone?: string;
}

export interface Inquiry {
  _id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  tutorId: string;
  subject: string;
  message: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string | Date;
  tutorName?: string;
}

export interface Review {
  _id: string;
  studentId: string;
  studentName: string;
  tutorId: string;
  rating: number;
  comment: string;
  createdAt: string | Date;
}

export interface FavoriteItem {
  _id: string;
  tutorId: string;
  profile: TutorProfile & {
    tutorName: string;
    tutorEmail: string;
  };
}

export interface AnalyticsCounts {
  totalStudents: number;
  totalTutors: number;
  totalInquiries: number;
  totalProfilesFilled: number;
}

export interface StudentRequirement {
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
  createdAt: string | Date;
}

export interface Message {
  _id: string;
  senderId: string;
  senderName: string;
  senderRole: "student" | "tutor";
  receiverId: string;
  receiverName: string;
  text: string;
  createdAt: string | Date;
}

export interface Conversation {
  otherUserId: string;
  otherUserName: string;
  otherUserRole: string;
  lastMessage: Message;
}
