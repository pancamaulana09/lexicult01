"use client";

import { motion } from "framer-motion";
import { Github, Instagram, Facebook, Twitter, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const ContactSection = () => {
  const socials = [
    { icon: Github, link: "https://github.com/yourusername", label: "GitHub" },
    { icon: Instagram, link: "https://instagram.com/yourusername", label: "Instagram" },
    { icon: MessageCircle, link: "https://discord.gg/yourserver", label: "Discord" },
    { icon: Facebook, link: "https://facebook.com/yourusername", label: "Facebook" },
    { icon: Twitter, link: "https://twitter.com/yourusername", label: "Twitter" },
  ];

  return (
    <div className="relative w-full h-auto overflow-hidden bg-primary py-16 px-4 sm:px-8 lg:px-16">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:4rem_4rem]" />

      {/* Content */}
      <motion.div
        className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        {/* Title */}
        <motion.h2
          className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Let’s Connect
        </motion.h2>

        {/* Subtitle */}
        <motion.p
          className="text-slate-300 text-base sm:text-lg mb-8"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          Lexicult is my passion project for mastering languages through stories, vocabulary, and culture.  
          Join me on this journey to make learning more immersive and fun.
        </motion.p>

        {/* Social Links */}
        <motion.div
          className="flex flex-wrap justify-center gap-6 mb-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          {socials.map(({ icon: Icon, link, label }, i) => (
            <motion.a
              key={label}
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-white transition-colors"
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300 }}
              aria-label={label}
            >
              <Icon size={28} />
            </motion.a>
          ))}
        </motion.div>

        {/* Contact Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          <Button
            variant="secondary"
            size="lg"
            onClick={() => {
              window.location.href = "mailto:your@email.com";
            }}
          >
            Contact Me
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ContactSection;
