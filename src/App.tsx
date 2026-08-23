import { useState} from "react";

type WikiApiResponse = [string, string[], string[], string[]];
type Term = { term: string; time: Date };
type Result = { title: string; url: string };

async function fetchWikiResults(url: string): Promise<WikiApiResponse>{
    const response = await fetch(url);
		if (!response.ok) {
			throw new Error(
				`Unable to Fetch Data, Please check 
				URL or Network connectivity!!`
			);
	}
    const data = await response.json();
    return data;

}

export default function App() {
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const term = (formData.get('search') as string).trim();
    if (!term) return;
    const url = `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(term)}&format=json&origin=*`;
    const data = await fetchWikiResults(url);
    const searchResults: Result[] = data[1].map((title, i) => ({
    title: title,
    url: data[3][i]
}));
  setresults(searchResults);
  addToHistory(term);
    e.currentTarget.reset();

  }

  function addToHistory(newTerm: string) {
    const newEntry: Term = { term: newTerm, time: new Date() };
    const newHistory = [...history]; // copy
    const existingIndex = newHistory.findIndex(item => item.term === newTerm);
    
    if (existingIndex !== -1) {
    newHistory.splice(existingIndex, 1);
    }
    newHistory.push(newEntry);
    if (newHistory.length > 5) {
        newHistory.shift(); // removes first (oldest) item
    }
    sethistory(newHistory);
  }
  const [results, setresults] = useState<Result[]>([]);
  const [history, sethistory] = useState<Term[]>([]);

  return (
    <div className="flex flex-col justify-center items-center min-h-dvh bg-gray-100 p-4">
      <div className="flex flex-col gap-8 w-full max-w-2xl">
        <h1 className="text-3xl font-semibold text-gray-700">Wiki fetching</h1>

        <form
          onSubmit={handleSubmit}
          className="p-8 rounded-2xl shadow-md flex flex-col border border-neutral-200"
        >
          <label
            htmlFor="search"
            className="text-xl font-medium text-gray-600 mb-2"
          >
            Search:
          </label>

          <div className="flex">
            <input
              name="search"
              id="search"
              className="grow font-light rounded-l-lg border-gray-300 border px-4 py-2"
            />

            <button
              type="submit"
              className="bg-teal-500 text-white px-4 py-2 rounded-r-lg hover:bg-teal-600 transition-colors cursor-pointer"
            >
              Submit
            </button>
          </div>
        </form>

        <div className="grid grid-cols-2 gap-8 border p-8 border-neutral-200 rounded-2xl shadow-md min-h-96">
          <div>
            <h2 className="text-2xl mb-4">Results</h2>
            {results.length === 0 ? <p>No results yet</p> :
              <ul>
                  {results.map(item => (
                      <li key={item.url}>
                          <a href={item.url} target="_blank" rel="noopener noreferrer" ><span className="font-medium">{item.title}</span></a>
                      </li>
                  ))}
              </ul> 
            } 
          </div>
          <div>
            <h2 className="text-2xl mb-4">Last 5 terms</h2>
            <ul>
              {history.map(item => (
                <li className="gap-2 flex">
                  <span className="font-medium">{item.term}</span>    
                  <span className="font-light">{item.time.toLocaleString()}</span>
                </li>
              ))}
            </ul>
          </div>    
        </div>
      </div>
    </div>
  );
}
