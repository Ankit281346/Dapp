import { useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import { CONTRACT_ABI, CONTRACT_ADDRESS } from "./contract";

function shortAddress(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function App() {
  const [walletAddress, setWalletAddress] = useState("");
  const [chainId, setChainId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("Connect wallet to start voting.");

  const [electionActive, setElectionActive] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [totalVotes, setTotalVotes] = useState(0);
  const [candidates, setCandidates] = useState([]);
  const [winner, setWinner] = useState({ name: "", voteCount: 0 });

  const contractReady = useMemo(() => {
    return CONTRACT_ADDRESS && !CONTRACT_ADDRESS.includes("PASTE_");
  }, []);

  function getEthereum() {
    if (!window.ethereum) {
      throw new Error("MetaMask not found. Please install MetaMask.");
    }
    return window.ethereum;
  }

  async function getContract(signerOrProvider) {
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signerOrProvider);
  }

  async function connectWallet() {
    try {
      const ethereum = getEthereum();
      const provider = new ethers.BrowserProvider(ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const network = await provider.getNetwork();

      setWalletAddress(accounts[0] || "");
      setChainId(network.chainId.toString());
      setStatus("Wallet connected.");
    } catch (error) {
      setStatus(error?.message || "Failed to connect wallet.");
    }
  }

  async function loadData() {
    if (!contractReady || !walletAddress) return;

    setIsLoading(true);
    try {
      const ethereum = getEthereum();
      const provider = new ethers.BrowserProvider(ethereum);
      const contract = await getContract(provider);

      const [active, voted, votes, count] = await Promise.all([
        contract.electionActive(),
        contract.hasVoted(walletAddress),
        contract.totalVotes(),
        contract.getCandidateCount()
      ]);

      const candidatePromises = [];
      for (let i = 0; i < Number(count); i += 1) {
        candidatePromises.push(contract.getCandidate(i));
      }
      const candidateRows = await Promise.all(candidatePromises);

      const [winnerName, winnerVotes] = await contract.getWinningCandidate();

      setElectionActive(active);
      setHasVoted(voted);
      setTotalVotes(Number(votes));
      setCandidates(
        candidateRows.map((entry, index) => ({
          index,
          name: entry[0],
          voteCount: Number(entry[1])
        }))
      );
      setWinner({ name: winnerName, voteCount: Number(winnerVotes) });
      setStatus("Voting data loaded.");
    } catch (error) {
      setStatus(error?.reason || error?.message || "Failed to load voting data.");
    } finally {
      setIsLoading(false);
    }
  }

  async function vote(candidateIndex) {
    if (!contractReady) {
      setStatus("Set CONTRACT_ADDRESS in src/contract.js first.");
      return;
    }

    setIsLoading(true);
    try {
      const ethereum = getEthereum();
      const provider = new ethers.BrowserProvider(ethereum);
      const signer = await provider.getSigner();
      const contract = await getContract(signer);

      const tx = await contract.vote(candidateIndex);
      setStatus("Transaction submitted. Waiting for confirmation...");
      await tx.wait();
      setStatus("Vote confirmed on-chain.");
      await loadData();
    } catch (error) {
      setStatus(error?.reason || error?.message || "Voting failed.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!walletAddress) return;
    loadData();
  }, [walletAddress]);

  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      setWalletAddress(accounts[0] || "");
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      if (!window.ethereum?.removeListener) return;
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, []);

  return (
    <main className="page">
      <div className="orb orb-a" aria-hidden="true" />
      <div className="orb orb-b" aria-hidden="true" />
      <section className="card">
        <header className="hero">
          <p className="kicker">Quantum Civic Protocol</p>
          <h1>Decentralized Voting</h1>
          <p className="subtitle">One wallet, one vote. Results become immutable records.</p>
        </header>

        <div className="status-grid">
          <div className="metric">
            <span className="label">Wallet</span>
            <p>{walletAddress ? shortAddress(walletAddress) : "Not connected"}</p>
          </div>
          <div className="metric">
            <span className="label">Chain ID</span>
            <p>{chainId || "-"}</p>
          </div>
          <div className="metric">
            <span className="label">Election</span>
            <p>{electionActive ? "Active" : "Closed"}</p>
          </div>
          <div className="metric">
            <span className="label">Total Votes</span>
            <p>{totalVotes}</p>
          </div>
        </div>

        <div className="actions">
          <button className="btn btn-primary" onClick={connectWallet} disabled={isLoading}>
            Connect MetaMask
          </button>
          <button
            className="btn btn-secondary"
            onClick={loadData}
            disabled={isLoading || !walletAddress}
          >
            Refresh Results
          </button>
        </div>

        {!contractReady && (
          <p className="warning">Set your deployed address in src/contract.js before voting.</p>
        )}

        <h2>Candidates</h2>
        <div className="candidate-list">
          {candidates.map((candidate) => (
            <div key={candidate.index} className="candidate-item">
              <div className="candidate-meta">
                <span className="candidate-rank">0{candidate.index + 1}</span>
                <strong>{candidate.name}</strong>
                <p>{candidate.voteCount} vote(s)</p>
              </div>
              <button
                className="btn btn-vote"
                onClick={() => vote(candidate.index)}
                disabled={
                  isLoading ||
                  !walletAddress ||
                  !electionActive ||
                  hasVoted ||
                  !contractReady
                }
              >
                Vote
              </button>
            </div>
          ))}
        </div>

        <div className="winner">
          <span className="label">Current Winner</span>
          <p>
            {winner.name || "-"} {winner.name ? `(${winner.voteCount} vote(s))` : ""}
          </p>
        </div>

        <p className="hint">
          {hasVoted
            ? "You have already voted with this wallet."
            : "You can vote once using your connected wallet."}
        </p>

        <p className="status">{status}</p>
      </section>
    </main>
  );
}
