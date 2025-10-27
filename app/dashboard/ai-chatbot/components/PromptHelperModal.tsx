"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { PromptTemplate, levelColors } from "@/types";
import { promptTemplates, categories, levels } from "@/constants/promptTemplates";

interface PromptHelperModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUseTemplate: (template: PromptTemplate) => void;
}

const PromptHelperModal: React.FC<PromptHelperModalProps> = ({
  isOpen,
  onClose,
  onUseTemplate,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filteredPrompts = promptTemplates.filter((template) => {
    const levelMatch =
      selectedLevel === "all" || template.level.includes(selectedLevel);
    const categoryMatch =
      selectedCategory === "all" || template.category === selectedCategory;
    return levelMatch && categoryMatch;
  });

  const handleUseTemplate = (template: PromptTemplate) => {
    onUseTemplate(template);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-base-100 rounded-2xl shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b border-base-200 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Template Bantuan Belajar</h2>
              <p className="text-sm text-muted-foreground">
                Pilih template untuk memulai pembelajaran yang efektif
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-base-200 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 p-6 border-b border-base-200">
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="px-3 py-2 border rounded-lg bg-base-100 text-base-content focus:outline-none focus:ring focus:ring-primary"
            >
              <option value="all">Semua Level</option>
              {levels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border rounded-lg bg-base-100 text-base-content focus:outline-none focus:ring focus:ring-primary"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Prompt Grid */}
          <div className="p-6 overflow-y-auto max-h-96">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPrompts.map((template) => {
                const IconComponent = template.icon;
                return (
                  <motion.button
                    key={template.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleUseTemplate(template)}
                    className="p-4 border rounded-xl hover:bg-base-200 transition-all text-left flex items-start gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-gradient-to-r from-primary to-secondary group-hover:scale-110 transition-transform">
                      <IconComponent className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{template.title}</h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            levelColors[template.level.split("-")[0] as keyof typeof levelColors]
                          }`}
                        >
                          {template.level}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {template.description}
                      </p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
                        <span>{template.category}</span>
                        <span>Klik untuk mulai</span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default React.memo(PromptHelperModal);
