import * as Yup from "yup";


const nameRegex = /^[A-Za-z ]+$/;
const phoneRegex = /^[6-9]\d{9}$/;

// at least 1 upper, 1 lower, 1 number, 1 special, min 8
const strongPassRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export const registerSchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(3, "Min 3 characters")
    .max(30, "Max 30 characters")
    .matches(nameRegex, "Only alphabets and space")
    .required("Name is required"),

  email: Yup.string()
    .trim()
    .email("Invalid email")
    .required("Email is required"),

  phone: Yup.string()
    .trim()
    .matches(phoneRegex, "Phone must be 10 digits & start with 6-9")
    .required("Phone is required"),

  password: Yup.string()
    .matches(strongPassRegex, "Must contain Upper, lower, number & special (min 8)")
    .required("Password is required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Confirm password is required"),

  terms: Yup.boolean()
    .oneOf([true], "Required")
    .required("Required")
});


export const loginSchema = Yup.object({
  email: Yup.string().email("Invalid email").required("Email required"),
  password: Yup.string().required("Password required")
});

export const forgotSchema = Yup.object({
  email: Yup.string().email("Invalid email").required("Email required")
});

export const otpSchema = Yup.object({
  otp: Yup.string().matches(/^\d{6}$/, "OTP must be 6 digits").required("OTP required")
});

export const playlistSchema = Yup.object({
  name: Yup.string().min(3).max(25).required("Name required"),
  description: Yup.string().max(120, "Max 120").nullable(),
  visibility: Yup.string().oneOf(["private", "public"]).required()
});

export const reportSchema = Yup.object({
  reason: Yup.string().oneOf(["Spam", "Copyright", "Violence", "Other"]).required("Reason required"),
  comment: Yup.string().when("reason", {
    is: "Other",
    then: (s) => s.min(10).max(200).required("Comment required for Other"),
    otherwise: (s) => s.max(200)
  }),
  email: Yup.string().email("Invalid email").required("Email required"),
  screenshotUrl: Yup.string()
    .nullable()
    .test("url-if-present", "Invalid URL", (v) => {
      if (!v) return true;
      try { new URL(v); return true; } catch { return false; }
    })
});

export const profileSchema = Yup.object({
  name: Yup.string()
    .matches(/^[A-Za-z ]+$/, "Only alphabets and spaces")
    .min(3).max(30).required(),
  phone: Yup.string().matches(/^[6-9]\d{9}$/, "Phone must be 10 digits starting 6-9").required(),
  avatarUrl: Yup.string()
    .nullable()
    .test("img-url", "Invalid image URL", (v) => {
      if (!v) return true;
      try { new URL(v); return true; } catch { return false; }
    }),
  bio: Yup.string().max(120, "Max 120").nullable(),
  dob: Yup.string().required("DOB required").test("age-13", "Must be 13+", (v) => {
    if (!v) return false;
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return false;
    const age = (Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
    return age >= 13;
  })
});

export const filterSchema = Yup.object({
  isLive: Yup.boolean(),
  durationRange: Yup.string().oneOf(["all", "0-5", "5-15", "15+"]),
  viewsRange: Yup.string().oneOf(["all", "0-1M", "1M-10M", "10M+"]),
  authors: Yup.array().of(Yup.string())
});
