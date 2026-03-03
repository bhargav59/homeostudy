import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type PropsWithChildren,
} from 'react';
import { useUserDB } from '@/src/db/providers';

export type FontSizeKey = 'small' | 'medium' | 'large';

const FONT_SIZE_VALUES: Record<FontSizeKey, number> = {
  small: 13,
  medium: 15,
  large: 18,
};

const LINE_HEIGHT_VALUES: Record<FontSizeKey, number> = {
  small: 19,
  medium: 22,
  large: 26,
};

interface FontSizeContextValue {
  fontSizeKey: FontSizeKey;
  fontSize: number;
  lineHeight: number;
}

const FontSizeContext = createContext<FontSizeContextValue>({
  fontSizeKey: 'medium',
  fontSize: 15,
  lineHeight: 22,
});

export function FontSizeProvider({ children }: PropsWithChildren) {
  const db = useUserDB();
  const [key, setKey] = useState<FontSizeKey>('medium');

  useEffect(() => {
    db.getFirstAsync<{ value: string }>(
      "SELECT value FROM user_preferences WHERE key = 'font_size'"
    ).then((row) => {
      if (row && (row.value === 'small' || row.value === 'medium' || row.value === 'large')) {
        setKey(row.value as FontSizeKey);
      }
    });
  }, [db]);

  return (
    <FontSizeContext.Provider
      value={{
        fontSizeKey: key,
        fontSize: FONT_SIZE_VALUES[key],
        lineHeight: LINE_HEIGHT_VALUES[key],
      }}
    >
      {children}
    </FontSizeContext.Provider>
  );
}

export function useFontSize(): FontSizeContextValue {
  return useContext(FontSizeContext);
}
