"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LinkShortener = exports.RandomStringGenerator = exports.JsonFileRepository = void 0;
const fs_1 = require("fs");
class JsonFileRepository {
    constructor(fileName = 'links.json') {
        this.linkMap = new Map();
        const links = require(process.env.PWD + '/' + fileName);
        const linkMap = new Map(Object.entries(links));
        this.linkMap = linkMap;
    }
    get(shortUrl) {
        return this.linkMap.get(shortUrl);
    }
    getByLongUrl(longUrl) {
        for (const [shortUrl, url] of this.linkMap.entries()) {
            if (url === longUrl) {
                return shortUrl;
            }
        }
        return undefined;
    }
    async save(shortUrl, longUrl) {
        this.linkMap.set(shortUrl, longUrl);
        const json = JSON.stringify(Object.fromEntries(this.linkMap));
        await this.persist(json);
    }
    exists(shortUrl) {
        return this.linkMap.get(shortUrl) !== undefined;
    }
    async persist(json) {
        return await fs_1.promises.writeFile('./links.json', json);
    }
}
exports.JsonFileRepository = JsonFileRepository;
class RandomStringGenerator {
    /**
     * Generates a pseudo random 5 character string
     */
    generate() {
        const randomString = [...Array(5)].map(() => {
            return Math.floor(Math.random() * 36).toString(36);
        }).join('');
        return randomString;
    }
}
exports.RandomStringGenerator = RandomStringGenerator;
class LinkShortener {
    /**
     *
     * @param stringGenerator The class that contains the string generation algorithm
     * @param linkRepository The repository for storing and retrieving links
     */
    constructor(stringGenerator, linkRepository) {
        this.linkRepository = linkRepository;
        this.stringGenerator = stringGenerator;
    }
    shorten(url) {
        const existingShortUrl = this.linkRepository.getByLongUrl(url);
        if (existingShortUrl) {
            return LinkShortener.BASE_URL + existingShortUrl;
        }
        let shortString = this.stringGenerator.generate();
        if (this.linkRepository.exists(shortString)) {
            shortString = this.shorten(url);
        }
        this.linkRepository.save(shortString, url);
        return LinkShortener.BASE_URL + shortString;
    }
}
exports.LinkShortener = LinkShortener;
LinkShortener.BASE_URL = 'http://localhost:5000/';
