import { getSkills } from "../../_actions/skills";
import SkillsClient from "./SkillsClient";

export default async function SkillsPage() {
  const skills = await getSkills();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Your Skills</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Skills define the personality, constraints, and instructions that YAP follows when generating responses.
        </p>
      </div>

      <SkillsClient initialSkills={skills} />
    </div>
  );
}

// Random
// Test commit 2
