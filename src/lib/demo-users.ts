// Demo student identities for hackathon testing (no real authentication needed).

export interface DemoUserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
}

export const DEMO_USERS: DemoUserProfile[] = [
  {
    id: "user-aryan",
    name: "Aryan",
    email: "aryan.sharma@campus.edu",
    phone: "+91-98100-11223",
    role: "CS Soph",
  },
  {
    id: "user-priya",
    name: "Priya",
    email: "priya.nair@campus.edu",
    phone: "+91-98200-33445",
    role: "Design Junior",
  },
  {
    id: "user-rahul",
    name: "Rahul",
    email: "rahul.verma@campus.edu",
    phone: "+91-98300-55667",
    role: "Mech Senior",
  },
  {
    id: "user-ananya",
    name: "Ananya",
    email: "ananya.roy@campus.edu",
    phone: "+91-98400-77889",
    role: "MBA 1st Yr",
  },
  {
    id: "user-dev",
    name: "Dev",
    email: "dev.patel@campus.edu",
    phone: "+91-98500-99001",
    role: "Campus Volunteer",
  },
];

export const ACTIVE_USER_COOKIE = "sleuth_demo_user";
export const DEFAULT_USER_ID = DEMO_USERS[0].id;
