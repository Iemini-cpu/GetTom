
export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const NOTES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

const MAJOR_SCALE_INTERVALS = [0, 2, 4, 5, 7, 9, 11];
const MINOR_SCALE_INTERVALS = [0, 2, 3, 5, 7, 8, 10];

const KEY_PROFILES: { [key: string]: number[] } = {};

// Generate all 24 major and minor key profiles
for (let i = 0; i < 12; i++) {
    const majorKeyName = `${NOTES[i]} Major`;
    const minorKeyName = `${NOTES_FLAT[i]}m Minor`;

    KEY_PROFILES[majorKeyName] = MAJOR_SCALE_INTERVALS.map(interval => (i + interval) % 12);
    KEY_PROFILES[minorKeyName] = MINOR_SCALE_INTERVALS.map(interval => (i + interval) % 12);
}

// Simple key detection algorithm
export const detectKey = (noteStrengths: number[]): string => {
    if (noteStrengths.every(s => s === 0)) {
        return '';
    }

    let bestMatch = { key: '', score: -1 };

    for (const key in KEY_PROFILES) {
        const profile = KEY_PROFILES[key];
        let score = 0;

        for (let i = 0; i < 12; i++) {
            if (profile.includes(i)) {
                score += noteStrengths[i]; // Add full strength if note is in key
            } else {
                score -= noteStrengths[i] * 0.5; // Penalize notes not in key
            }
        }
        
        // Boost the root note
        const rootNoteIndex = NOTES.indexOf(key.split(' ')[0].replace('m', ''));
        if (rootNoteIndex !== -1) {
            score += noteStrengths[rootNoteIndex] * 0.2;
        }

        if (score > bestMatch.score) {
            bestMatch = { key, score };
        }
    }

    return bestMatch.key;
};
