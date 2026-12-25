import { observable, computed, action, configure } from "mobx";
import { SearchError, fetchSearchResults, Page, Article, fetchArticle } from "./api.js";
import { DEFAULT_LANGUAGE } from "./consts.js";
import { createContext } from "react";
import debounce from "lodash/debounce.js";

// Actions here go on changing the store after an await.
configure({ enforceActions: "never" });

/** The user is in the search field, and hasn't gone to a result. */
const NONE = -1;

export class Store {
  // input
  @observable
  accessor input: string = "";
  @action
  updateInputs = (value: string) => {
    this.input = value;
    this.selectedIndex = NONE;
    this.isListOpen = true;
    this.debouncedSearch();
  };
  @action
  debouncedSearch = debounce(async () => {
    if (!this.input.length) {
      this.results = [];
      return;
    }
    const data = await fetchSearchResults(this.input);
    if (data.type === "Results") {
      this.error = null;
      this.results = data.results;
    } else {
      this.error = data;
      this.results = [];
    }
    this.selectedIndex = NONE;
  }, 200);

  // selectedIndex
  @observable
  accessor selectedIndex: number = NONE;
  /** Down and Up go into the list from the search field, and around its ends. */
  @action
  selectNext = () => {
    this.isListOpen = true;
    this.select((this.selectedIndex + 1) % this.results.length);
  };
  @action
  selectPrev = () => {
    this.isListOpen = true;
    this.select(this.selectedIndex > 0 ? this.selectedIndex - 1 : this.results.length - 1);
  };
  /** Goes back to the search field, and leaves the list showing. */
  @action
  selectNone = () => {
    this.selectedIndex = NONE;
  };
  /** Closes the list, or clears the search if it's closed already. */
  @action
  escape = () => {
    if (this.hasList) {
      this.selectNone();
      this.isListOpen = false;
    } else {
      this.updateInputs("");
      this.results = [];
      this.error = null;
    }
  };
  @action
  select = (index: number) => {
    if (index >= 0 && this.results.length > index) {
      this.selectedIndex = index;
    }
  };
  @computed
  get selectedPageID(): number {
    return this.results[this.selectedIndex].pageid;
  }
  @computed
  get selectedURL(): string {
    if (this.selectedIndex >= 0 && this.results.length > this.selectedIndex) {
      return `https://${this.lang}.wikipedia.org/?curid=${this.selectedPageID}`;
    } else {
      return "";
    }
  }
  @computed
  get selectedTitle(): string {
    return this.results[this.selectedIndex].title;
  }

  // article
  @observable
  accessor article: Article = { type: "Article", title: "", summary: "" };
  @observable
  accessor isArticleLoading: boolean = false;
  @action
  updateArticle = async () => {
    this.article.title = this.selectedTitle;
    this.isArticleLoading = true;
    const article = await fetchArticle(this.selectedPageID);
    if (article.type === "SearchError") {
      this.article.summary = article.reason;
    } else {
      this.article.summary = article.summary;
    }
    this.isArticleLoading = false;
  };

  // results
  @observable
  accessor results: Page[] = [];

  @observable
  accessor isListOpen: boolean = true;
  /** Whether there are results on the screen. */
  @computed
  get hasList(): boolean {
    return this.isListOpen && this.results.length > 0;
  }

  /** What came of the search, in words. */
  @computed
  get status(): string {
    if (!this.input.length) {
      return "";
    } else if (this.error) {
      return this.error.reason;
    } else if (!this.hasList) {
      return "";
    }
    return this.results.length === 1 ? "1 result" : `${this.results.length} results`;
  }

  // isDetailsOpen
  @observable
  accessor isDetailsOpen: boolean = false;
  @action
  toggleDetails = () => {
    if (this.isDetailsOpen) {
      this.isDetailsOpen = false;
    } else if (this.hasList && this.selectedIndex !== NONE) {
      this.updateArticle();
      this.isDetailsOpen = true;
    }
  };

  @observable
  accessor isCleanUpTime: boolean = false;

  @observable
  accessor lang = DEFAULT_LANGUAGE;

  @observable
  accessor error: SearchError | null = null;
}

export const store = new Store();
export const StoreContext = createContext(store);
