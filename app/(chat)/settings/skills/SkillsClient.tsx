"use client";

import { useState, useRef } from "react";
import { Plus, Trash2, Edit2, Upload, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createSkill, updateSkill, deleteSkill, toggleSkillActiveStatus } from "../../_actions/skills";

type Skill = {
  id: string;
  name: string;
  description: string | null;
  systemPrompt: string;
  isActive: number | null;
};

export default function SkillsClient({ initialSkills }: { initialSkills: Skill[] }) {
  const [skills, setSkills] = useState<Skill[]>(initialSkills);
  const [isOpen, setIsOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [isActive, setIsActive] = useState(true);

  const resetForm = () => {
    setName("");
    setDescription("");
    setSystemPrompt("");
    setIsActive(true);
    setEditingSkill(null);
  };

  const handleOpenEdit = (skill: Skill) => {
    setEditingSkill(skill);
    setName(skill.name);
    setDescription(skill.description || "");
    setSystemPrompt(skill.systemPrompt);
    setIsActive(skill.isActive === 1);
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSkill) {
      await updateSkill(editingSkill.id, {
        name,
        description,
        systemPrompt,
        isActive: isActive ? 1 : 0,
      });
    } else {
      await createSkill({
        name,
        description,
        systemPrompt,
        isActive: isActive ? 1 : 0,
      });
    }
    
    // Optimistic UI update or refresh
    // For simplicity, let's just refresh the page to get the updated data from server component
    window.location.reload();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this skill?")) {
      await deleteSkill(id);
      setSkills(skills.filter(s => s.id !== id));
    }
  };

  const handleToggle = async (id: string, checked: boolean) => {
    const newStatus = checked ? 1 : 0;
    // Optimistic update
    setSkills(skills.map(s => s.id === id ? { ...s, isActive: newStatus } : s));
    await toggleSkillActiveStatus(id, newStatus);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      if (!content) return;

      const skillName = file.name.replace(/\.md$/i, "");
      
      // Populate the form and open the dialog as a "Create New Skill"
      setName(skillName);
      setDescription("Imported from markdown file.");
      setSystemPrompt(content);
      setIsActive(true);
      setEditingSkill(null);
      setIsOpen(true);
    };
    reader.readAsText(file);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 rounded-xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-slate-200/50 dark:border-slate-800/50 flex justify-between items-center bg-slate-50/30 dark:bg-slate-900/30">
        <h3 className="font-medium text-slate-900 dark:text-white">Configured Skills</h3>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => window.location.reload()} className="text-slate-600 dark:text-slate-400">
            <RefreshCw className="size-4 mr-1" /> Refresh
          </Button>
          
          <input 
            type="file" 
            accept=".md" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
          />
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="text-slate-600 dark:text-slate-400">
            <Upload className="size-4 mr-1" /> Import Skill
          </Button>

          <Dialog open={isOpen} onOpenChange={(open) => {
            setIsOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger render={<Button size="sm" className="bg-sky-500 hover:bg-sky-600 text-white" />}>
              <Plus className="size-4 mr-1" /> Add Skill
            </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{editingSkill ? "Edit Skill" : "Create New Skill"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Skill Name</Label>
                <Input 
                  id="name" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="e.g. Pirate Persona" 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Input 
                  id="description" 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="e.g. Makes the assistant speak like a pirate." 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="systemPrompt">System Prompt</Label>
                <Textarea 
                  id="systemPrompt" 
                  value={systemPrompt} 
                  onChange={(e) => setSystemPrompt(e.target.value)} 
                  placeholder="You are a pirate. You must answer all questions with pirate slang." 
                  className="min-h-[120px]"
                  required 
                />
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Switch 
                  id="active" 
                  checked={isActive} 
                  onCheckedChange={setIsActive} 
                />
                <Label htmlFor="active">Active by default</Label>
              </div>
              
              <div className="pt-4 flex justify-end">
                <Button type="submit" className="bg-sky-500 hover:bg-sky-600 text-white">
                  {editingSkill ? "Save Changes" : "Create Skill"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>
      
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[200px]">Name</TableHead>
            <TableHead>Description</TableHead>
            <TableHead className="w-[100px] text-center">Status</TableHead>
            <TableHead className="w-[120px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {skills.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center text-slate-500">
                No skills configured yet. Add your first skill!
              </TableCell>
            </TableRow>
          ) : (
            skills.map((skill) => (
              <TableRow key={skill.id}>
                <TableCell className="font-medium">{skill.name}</TableCell>
                <TableCell className="text-slate-500 truncate max-w-[300px]">
                  {skill.description || "No description"}
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex justify-center">
                    <Switch 
                      checked={skill.isActive === 1} 
                      onCheckedChange={(checked) => handleToggle(skill.id, checked)}
                    />
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="size-8 text-slate-500 hover:text-sky-600"
                      onClick={() => handleOpenEdit(skill)}
                    >
                      <Edit2 className="size-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="size-8 text-slate-500 hover:text-red-600"
                      onClick={() => handleDelete(skill.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
