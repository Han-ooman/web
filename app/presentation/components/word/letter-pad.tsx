import { Link } from "react-router";
import { ActionIcon, Group } from "@mantine/core";
import { useLocalePath } from "@/application/i18n/use-locale";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/** Pad A-Z yang sama di beranda dan halaman huruf. */
export function LetterPad({ active }: { active?: string }) {
  const lp = useLocalePath();
  const current = active?.toLowerCase();

  return (
    <Group gap="xs" justify="center">
      {LETTERS.map((letter) => {
        const lower = letter.toLowerCase();
        const selected = current === lower;
        return (
          <ActionIcon
            key={letter}
            component={Link}
            to={lp(`/huruf/${lower}`)}
            variant={selected ? "filled" : "light"}
            size="input-md"
            radius="md"
            fw={600}
            aria-current={selected ? "page" : undefined}
          >
            {letter}
          </ActionIcon>
        );
      })}
    </Group>
  );
}
