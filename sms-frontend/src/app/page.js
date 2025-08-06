"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

export default function Home() {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const fullText = "Service Request Management System";

  useEffect(() => {
    const delay = deleting ? 70 : 120;
    const timer = setTimeout(() => {
      setText(
        deleting
          ? fullText.substring(0, index - 1)
          : fullText.substring(0, index + 1)
      );

      setIndex((prev) => {
        if (deleting) return prev - 1;
        else return prev + 1;
      });

      if (!deleting && index === fullText.length) {
        setTimeout(() => setDeleting(true), 800);
      }
      if (deleting && index === 0) {
        setDeleting(false);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [index, deleting]);

  const handleLogin = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error("Response was not ok:", errorText);
        throw new Error("Login failed");
      }

      const data = await res.json();
      console.log("Login success:", data);

      // ✅ Save to session
      sessionStorage.setItem("username", data.userName);
      sessionStorage.setItem("authType", data.authType);

      // ✅ Save branch data if branch user
      if (
        data.authType === "Branch Admin" ||
        data.authType === "Branch Non-Admin"
      ) {
        if (data.branch_id && data.branch_name) {
          localStorage.setItem("branch_id", data.branch_id);
          localStorage.setItem("branch_name", data.branch_name);
        } else {
          setError("Branch info missing in server response.");
          return;
        }
        router.push("/branch-dashboard");
      } else if (
        data.authType === "Admin" ||
        data.authType === "Super Admin"
      ) {
        router.push("/admin-dashboard");
      } else {
        setError("Unknown role. Access denied.");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      setError("Server error. Please try again later.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  const getBgImage = () => {
  const hostname = typeof window !== 'undefined' ? window.location.hostname : "";

  if (hostname.includes("hospital")) return "/images/hospital.jpg";
  if (hostname.includes("university")) return "/images/university.jpg";
  if (hostname.includes("corporate")) return "/images/corporate.jpg";

  return "/images/default.jpg"; 
};

  return (
    <div className="min-h-screen bg-white text-black flex flex-col justify-between">
      {/* Header */}
      <header className="bg-gray-900 text-white px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <img
            src="/logo.png"
            alt="Logo"
            className="w-10 h-10 rounded-full border border-white"
          />
          <span className="text-lg font-bold">
            {text}
            <span className="border-r-2 border-white animate-pulse ml-1" />
          </span>
        </div>
        <button
          onClick={() =>
            document
              .getElementById("login-section")
              .scrollIntoView({ behavior: "smooth" })
          }
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-full text-white"
        >
          Login
        </button>
      </header>

      {/* Vision & Mission */}
      <section className="flex flex-col md:flex-row justify-around items-start bg-gray-100 py-10 px-5 md:px-20 gap-10">
        <div className="md:w-1/2">
          <h2 className="text-xl font-bold mb-2">Our Vision</h2>
          <p className="text-gray-700">
            To streamline service request processes and empower users with a simple,
            responsive, and effective platform.
          </p>
        </div>
        <div className="md:w-1/2">
          <h2 className="text-xl font-bold mb-2">Our Mission</h2>
          <p className="text-gray-700">
            To deliver a seamless service request experience with role-based access,
            real-time updates, and mobile-first design.
          </p>
        </div>
      </section>

      {/* Login Form */}
      <section
        id="login-section"
        className="flex flex-col items-center justify-center py-20 px-4 bg-white"
        style={{
        backgroundImage: `url(${getBgImage()})`,
        backgroundSize: 'cover',       
        backgroundPosition: 'center',  
        backgroundRepeat: 'no-repeat', 
      }}
      >
        <div className="w-full max-w-md bg-gray-100 rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-semibold mb-6 text-center">Login</h2>

          <div className="mb-5">
            <label className="block mb-1 font-semibold text-gray-800">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full px-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-300 shadow-sm focus:shadow-md"
              placeholder="Enter your username"
            />
          </div>

          <div className="mb-5 relative">
            <label className="block mb-1 font-semibold text-gray-800">Password</label>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full px-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-300 shadow-sm focus:shadow-md pr-10"
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-9 text-gray-600"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

          <button
            onClick={handleLogin}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-full transition-all duration-300 shadow-md hover:shadow-lg"
          >
            Login
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-6 px-8 flex flex-col md:flex-row justify-between items-center text-sm">
        <div className="mb-4 md:mb-0 md:text-left">
          <p>Phone No.: +91 98765 43210</p>
          <p>Address: Coimbatore, Tamil Nadu</p>
        </div>
        <div className="mb-4 md:mb-0 text-center">
          © 2025 Service Request System. All rights reserved.
        </div>
        <div className="md:text-right">
          <p>EmailID: support@srsystem.com</p>
          <p>LinkedIn: linkedin.com/in/srsystem</p>
        </div>
      </footer>
    </div>
  );
}
