"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function DashboardPage() {
  const [figmaUrl, setFigmaUrl] = useState("");

  const handleImport = async () => {
    if (figmaUrl.trim()) {
      try {
        const response = await fetch("/api/figma/import", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ figmaUrl: figmaUrl.trim() }),
        });

        const result = await response.json();

        if (!response.ok) {
          console.error("Import error:", result.error);
          return;
        }

        console.log("Figma import response:", result);
        setFigmaUrl("");
      } catch (error) {
        console.error("Failed to import Figma URL:", error);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto"
    >
      <div className="flex justify-center items-center w-full mt-10">
        <div className="sm:max-w-[680px] w-full h-[380px] flex flex-col justify-center items-center p-8 border border-[#ebebeb] dark:border-border rounded-2xl bg-card">
          <div className="flex flex-col items-center gap-5 w-full">
            {/* Figma Icon */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="w-12 h-12 bg-muted rounded-lg flex justify-center items-center"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 200 300"
                width="24"
                height="24"
                role="presentation"
              >
                <path
                  fill="#0acf83"
                  d="M50 300c27.6 0 50-22.4 50-50v-50H50c-27.6 0-50 22.4-50 50s22.4 50 50 50z"
                />
                <path
                  fill="#a259ff"
                  d="M0 150c0-27.6 22.4-50 50-50h50v100H50c-27.6 0-50-22.4-50-50z"
                />
                <path
                  fill="#f24e1e"
                  d="M0 50C0 22.4 22.4 0 50 0h50v100H50C22.4 100 0 77.6 0 50z"
                />
                <path
                  fill="#ff7262"
                  d="M100 0h50c27.6 0 50 22.4 50 50s-22.4 50-50 50h-50V0z"
                />
                <path
                  fill="#1abcfe"
                  d="M200 150c0 27.6-22.4 50-50 50s-50-22.4-50-50 22.4-50 50-50 50 22.4 50 50z"
                />
              </svg>
            </motion.div>

            <div className="flex flex-col gap-5 w-full max-w-[484px]">
              {/* Title + Input */}
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="space-y-3 text-center"
              >
                <p className="text-lg leading-[150%] font-semibold text-foreground">
                  Figma frame or file import
                </p>

                <Input
                  type="text"
                  value={figmaUrl}
                  onChange={(e) => setFigmaUrl(e.target.value)}
                  placeholder="Paste your Figma frame or file URL"
                  className="w-full h-[42px] rounded-xl bg-muted text-foreground placeholder:text-muted-foreground focus:border-ring border-transparent"
                />
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="flex flex-col gap-4 justify-center items-center"
              >
                <Button
                  onClick={handleImport}
                  disabled={!figmaUrl.trim()}
                  className="min-w-[120px] h-8 text-xs"
                  variant={figmaUrl.trim() ? "default" : "secondary"}
                >
                  Start Import
                </Button>

                {/* Warning */}
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                  className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800/50 p-4 rounded-xl flex gap-2 mt-2 w-full"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="currentColor"
                    viewBox="0 0 256 256"
                    className="text-yellow-600 dark:text-yellow-400 mt-0.5"
                  >
                    <path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z" />
                  </svg>

                  <p className="text-xs leading-[150%] text-yellow-800 dark:text-yellow-200">
                    Figma has recently introduced API rate limits based on your
                    subscription plan. Your request may be impacted.
                  </p>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
