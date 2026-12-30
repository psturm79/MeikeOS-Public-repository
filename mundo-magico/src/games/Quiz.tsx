import { useState } from 'react';
import { Ask, Dots, useRounds, type GameProps } from '../components/ui.tsx';
import { QUIZ } from '../data/content.ts';
import { sample } from '../lib/logic.ts';

export function Quiz({ level, onDone }: GameProps) {
  const [questions] = useState(() => sample(QUIZ[level - 1]!, 6));
  const rounds = useRounds(questions.length, onDone);
  return (
    <div className="stack">
      <Dots at={rounds.round} total={questions.length} />
      <Ask key={rounds.round} question={questions[rounds.round]!} onMiss={rounds.miss} onRight={rounds.next} />
    </div>
  );
}
