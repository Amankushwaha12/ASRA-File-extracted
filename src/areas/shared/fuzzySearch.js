"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fuzzySearch = exports.FuzzySearch = void 0;
const EXACT_MATCH_SCORE = 1;
const WORD_PREFIX_SCORE = .95;
const WORD_SOME_PREFIX_SCORE = .925;
const ABBREVIATION_SCORE = .9;
const FUZZY_SEARCH_MIN_SCORE = 0.6;
class FuzzySearch {
    constructor() {
        this.searchTerm = "";
        this.qWords = [];
        this.minScore = FUZZY_SEARCH_MIN_SCORE;
    }
    static levenshtein(a, b) {
        const dp = Array(b.length + 1).fill(0).map((_, i) => i);
        for (let i = 1; i <= a.length; i++) {
            let prev = i - 1;
            dp[0] = i;
            for (let j = 1; j <= b.length; j++) {
                const temp = dp[j];
                dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
                prev = temp;
            }
        }
        return dp[b.length];
    }
    static similarity(a, b) {
        return 1 - FuzzySearch.levenshtein(a, b) / Math.max(a.length, b.length, 1);
    }
    set freeText(value) {
        this.searchTerm = FuzzySearch.normalizeForSimilarity(value);
        this.qWords = FuzzySearch.splitIntoWords(this.searchTerm);
        this.cache = new Map();
    }
    scoreItem(item) {
        const q = this.searchTerm;
        const tags = item.searchMetadata.tags;
        const name = item.searchMetadata.name;
        if (!q) {
            return false;
        }
        if (this.cache.has(name)) {
            item.searchMetadata.score = this.cache.get(name);
        }
        else {
            if (tags.includes(q)) {
                item.searchMetadata.score = EXACT_MATCH_SCORE;
                return true;
            }
            const qWords = this.qWords;
            const tWords = item.searchMetadata.tagWords;
            if (tWords.some(w => w.startsWith(q)) ||
                qWords.every(qw => tWords.some(w => w.startsWith(qw)))) {
                item.searchMetadata.score = WORD_PREFIX_SCORE;
            }
            else if (qWords.some(qw => tWords.some(w => w.startsWith(qw)))) {
                item.searchMetadata.score = WORD_SOME_PREFIX_SCORE;
            }
            else {
                const abbScore = FuzzySearch.scoreAbbreviations(qWords.join() + String.fromCharCode(0), item.searchMetadata.nameWords);
                if (abbScore > 0) {
                    item.searchMetadata.score = ABBREVIATION_SCORE;
                }
                else if (q.length >= 3) {
                    item.searchMetadata.score = Math.max(FuzzySearch.similarity(q, tags), ...tWords.map(t => FuzzySearch.similarity(q, t)));
                }
                else {
                    item.searchMetadata.score = 0;
                }
            }
            this.cache.set(name, item.searchMetadata.score);
        }
        return item.searchMetadata.score >= this.minScore;
    }
    static scoreAbbreviations(qStr, words) {
        if (words.length === 0) {
            return qStr.charCodeAt(0) === 0 ? 0 : -999;
        }
        else if (qStr.length === 0) {
            return 0;
        }
        let word = words[0];
        for (let i = 1; i <= qStr.length; i++) {
            if (!word.startsWith(qStr.slice(0, i))) {
                let isPrefix = i > 1;
                let score = isPrefix ? 1 : 0;
                let nextScore = FuzzySearch.scoreAbbreviations(qStr.slice(i - 1), words.slice(1));
                if (nextScore < 0 && words.length > 1) {
                    let nextWord = words[1];
                    for (let j = i - 1; j >= 0; j--) {
                        if (nextWord.startsWith(qStr.slice(j, i))) {
                            nextScore = FuzzySearch.scoreAbbreviations(qStr.slice(j), words.slice(1));
                            break;
                        }
                    }
                }
                return score + nextScore;
            }
        }
        return 0;
    }
    static getSortMethod(innerSort) {
        return (a, b) => {
            if (a.searchMetadata.score === b.searchMetadata.score) {
                switch (a.searchMetadata.score) {
                    case EXACT_MATCH_SCORE:
                    case WORD_PREFIX_SCORE:
                    case WORD_SOME_PREFIX_SCORE:
                    case ABBREVIATION_SCORE:
                        return innerSort(a, b);
                }
            }
            return b.searchMetadata.score - a.searchMetadata.score;
        };
    }
    static normalizeForSimilarity(name) {
        const normalize = (s) => s
            .toLowerCase()
            .normalize("NFKD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
        const collapseRepeats = (s, maxRepeats = 2) => s.replace(/(.)\1{2,}/g, (_, ch) => ch.repeat(maxRepeats));
        return collapseRepeats(normalize(name));
    }
    static splitIntoWords(name, normalize) {
        let result = name.split(/[ &\-]+|(?<=[a-z])(?=[A-Z])/g)
            .map(w => w.toLowerCase());
        if (normalize) {
            result = result.map(w => FuzzySearch.normalizeForSimilarity(w));
        }
        return result;
    }
}
exports.FuzzySearch = FuzzySearch;
exports.fuzzySearch = new FuzzySearch();
