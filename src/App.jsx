import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [questions, setQuestions] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [selectedSubject, setSelectedSubject] = useState('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState('all')
  const [favorites, setFavorites] = useState([])
  const [view, setView] = useState('quiz') // 'quiz' or 'favorites'
  const [stats, setStats] = useState({
    total: 0,
    OS: 0,
    DBMS: 0,
    OOPs: 0,
    Basic: 0,
    Intermediate: 0,
    Advanced: 0
  })
  const [progress, setProgress] = useState({
    OS: { viewed: 0, total: 0 },
    DBMS: { viewed: 0, total: 0 },
    OOPs: { viewed: 0, total: 0 }
  })
  const [loading, setLoading] = useState(true)

  // New state to track question history
  const [questionHistory, setQuestionHistory] = useState([]);

  // Load questions from JSON files
  useEffect(() => {
    const loadQuestions = async () => {
      try {
        const [osResponse, dbmsResponse, oopsResponse] = await Promise.all([
          fetch('/os.json'),
          fetch('/dbms.json'),
          fetch('/oops.json')
        ])

        if (!osResponse.ok) throw new Error('OS JSON not found');
        if (!dbmsResponse.ok) throw new Error('DBMS JSON not found');
        if (!oopsResponse.ok) throw new Error('OOPs JSON not found');
        
        const [osData, dbmsData, oopsData] = await Promise.all([
          osResponse.json(),
          dbmsResponse.json(),
          oopsResponse.json()
        ]);
        
        const processQuestions = (data, subject) => {
          return (data || []).map(q => ({
            id: `${subject}-${q.number || Math.random()}`,
            subject: subject,
            difficulty: q.difficulty || 'basic', // Ensure difficulty is lowercase
            question: q.question || '',
            answer: q.answer || ''
          }))
        }

        const osQuestions = processQuestions(osData, 'OS');
        const dbmsQuestions = processQuestions(dbmsData, 'DBMS');
        const oopsQuestions = processQuestions(oopsData, 'OOPs');
        
        const allQuestions = [...osQuestions, ...dbmsQuestions, ...oopsQuestions];
        
        // Load favorites from localStorage
        const savedFavorites = JSON.parse(localStorage.getItem('favorites')) || []
        const savedFavIds = new Set(savedFavorites.map(fav => fav.id));
        
        // Merge favorite status into the questions
        const questionsWithFavStatus = allQuestions.map(q => ({
          ...q,
          isFavorite: savedFavIds.has(q.id)
        }))

        setQuestions(questionsWithFavStatus);
        setFavorites(savedFavorites);
        
        // Initialize stats and progress
        setStats({
          total: questionsWithFavStatus.length,
          OS: osQuestions.length,
          DBMS: dbmsQuestions.length,
          OOPs: oopsQuestions.length,
          Basic: questionsWithFavStatus.filter(q => q.difficulty.toLowerCase() === "basic").length,
          Intermediate: questionsWithFavStatus.filter(q => q.difficulty.toLowerCase() === "intermediate").length,
          Advanced: questionsWithFavStatus.filter(q => q.difficulty.toLowerCase() === "advanced").length
        })

        setProgress({
          OS: { viewed: 0, total: osQuestions.length },
          DBMS: { viewed: 0, total: dbmsQuestions.length },
          OOPs: { viewed: 0, total: oopsQuestions.length }
        })

        // Load a random question initially
        if (questionsWithFavStatus.length > 0) {
          generateRandomQuestion(questionsWithFavStatus)
        }
        
        setLoading(false)
      } catch (err) {
        console.error("Error loading JSON files:", err)
        // Fallback to sample data if files can't be loaded
        loadSampleData()
        setLoading(false)
      }
    }

    loadQuestions()
  }, [])

  // Sample data fallback
  const loadSampleData = () => {
    const sampleQuestions = [
      {
        id: 'os-1',
        question: "What is a process and process table?",
        answer: "A process is an instance of a program in execution. The operating system maintains a process table to keep track of the state of all processes.",
        difficulty: "basic",
        subject: "OS"
      },
      {
        id: 'os-2',
        question: "What is virtual memory?",
        answer: "Virtual memory is a memory management technique that provides an 'idealized abstraction' of the storage resources that are actually available on a given machine.",
        difficulty: "intermediate",
        subject: "OS"
      },
      {
        id: 'dbms-1',
        question: "What is a primary key?",
        answer: "A Primary Key is a unique identifier for each record in a table.",
        difficulty: "basic",
        subject: "DBMS"
      },
      {
        id: 'dbms-2',
        question: "What is normalization?",
        answer: "Normalization is the process of organizing data in a database to reduce redundancy and improve data integrity.",
        difficulty: "intermediate",
        subject: "DBMS"
      },
      {
        id: 'oops-1',
        question: "What is a Class?",
        answer: "A class is a blueprint for creating objects.",
        difficulty: "basic",
        subject: "OOPs"
      },
      {
        id: 'oops-2',
        question: "What is Encapsulation?",
        answer: "Encapsulation is the bundling of data and methods that operate on that data into a single unit.",
        difficulty: "intermediate",
        subject: "OOPs"
      }
    ]

    const savedFavorites = JSON.parse(localStorage.getItem('favorites')) || []
    const savedFavIds = new Set(savedFavorites.map(fav => fav.id));
    setFavorites(savedFavorites)

    const questionsWithFavStatus = sampleQuestions.map(q => ({
      ...q,
      isFavorite: savedFavIds.has(q.id)
    }))
    
    setQuestions(questionsWithFavStatus)
    setStats({
      total: questionsWithFavStatus.length,
      OS: 2,
      DBMS: 2,
      OOPs: 2,
      Basic: 3,
      Intermediate: 3,
      Advanced: 0
    })
    
    setProgress({
      OS: { viewed: 0, total: 2 },
      DBMS: { viewed: 0, total: 2 },
      OOPs: { viewed: 0, total: 2 }
    })
    
    if (questionsWithFavStatus.length > 0) {
      generateRandomQuestion(questionsWithFavStatus)
    }
  }

  const generateRandomQuestion = (questionSet = questions) => {
    if (questionSet.length === 0) {
      console.error("No questions available")
      return
    }
    
    let filteredQuestions = questionSet

    if (selectedSubject !== 'all') {
      filteredQuestions = filteredQuestions.filter(q => q.subject === selectedSubject)
    }

    if (selectedDifficulty !== 'all') {
      filteredQuestions = filteredQuestions.filter(q => q.difficulty === selectedDifficulty.toLowerCase())
    }

    if (filteredQuestions.length === 0) {
      alert('No questions available for the selected filters!')
      return
    }

    const randomIndex = Math.floor(Math.random() * filteredQuestions.length)
    const newQuestion = filteredQuestions[randomIndex]

    // To prevent immediate duplicates, generate another one if it's the same
    if (newQuestion && currentQuestion && newQuestion.id === currentQuestion.id && filteredQuestions.length > 1) {
      const secondTryIndex = (randomIndex + 1) % filteredQuestions.length
      setCurrentQuestion(filteredQuestions[secondTryIndex])
      // Update progress and history for the new question
      if (filteredQuestions[secondTryIndex]) {
        updateProgress(filteredQuestions[secondTryIndex].subject)
        setQuestionHistory(prev => {
          const lastId = prev[prev.length - 1];
          if (lastId !== currentQuestion.id) {
            return [...prev, currentQuestion.id];
          }
          return prev;
        });
      }
    } else {
      setCurrentQuestion(newQuestion)
      // Update progress and history for the new question
      if (newQuestion) {
        updateProgress(newQuestion.subject)
        setQuestionHistory(prev => {
          const lastId = prev[prev.length - 1];
          if (currentQuestion && lastId !== currentQuestion.id) {
            return [...prev, currentQuestion.id];
          }
          return prev;
        });
      }
    }
    
    setShowAnswer(false)
  }

  const handlePreviousQuestion = () => {
    if (questionHistory.length > 0) {
      const lastQuestionId = questionHistory[questionHistory.length - 1];
      const previousQuestion = questions.find(q => q.id === lastQuestionId);
      if (previousQuestion) {
        setCurrentQuestion(previousQuestion);
        // Remove the last ID from history
        setQuestionHistory(prev => prev.slice(0, -1));
        setShowAnswer(false);
      }
    }
  };

  const updateProgress = (subject) => {
    setProgress(prev => ({
      ...prev,
      [subject]: {
        ...prev[subject],
        viewed: Math.min(prev[subject].viewed + 1, prev[subject].total)
      }
    }))
  }

  const toggleAnswer = () => {
    setShowAnswer(!showAnswer)
  }

  const toggleFavorite = () => {
    if (!currentQuestion) return
    
    const isCurrentlyFavorite = questions.find(q => q.id === currentQuestion.id)?.isFavorite
    
    const updatedFavorites = isCurrentlyFavorite
      ? favorites.filter(fav => fav.id !== currentQuestion.id)
      : [...favorites, { ...currentQuestion, isFavorite: true }]
    
    setFavorites(updatedFavorites)
    localStorage.setItem('favorites', JSON.stringify(updatedFavorites))
    
    // Update the main questions array and current question state
    setQuestions(prev => 
      prev.map(q => 
        q.id === currentQuestion.id 
          ? { ...q, isFavorite: !q.isFavorite } 
          : q
      )
    )
    
    setCurrentQuestion(prev => ({ 
      ...prev, 
      isFavorite: !isCurrentlyFavorite 
    }))
  }

  const handleSubjectChange = (subject) => {
    setSelectedSubject(subject)
  }

  const handleDifficultyChange = (difficulty) => {
    setSelectedDifficulty(difficulty)
  }

  const navigateToFavorites = () => {
    setView('favorites')
  }

  const navigateToQuiz = () => {
    setQuestions(prev => [...prev]) // Force a state update to trigger useEffect
    setView('quiz')
  }

  // Effect to generate new question when filters change
  useEffect(() => {
    if (questions.length > 0 && view === 'quiz') {
      generateRandomQuestion(questions)
    }
  }, [selectedSubject, selectedDifficulty, questions.length, view])

  if (loading) {
    return (
      <div className="app">
        <div className="container">
          <div className="loading">Loading questions...</div>
        </div>
      </div>
    )
  }

  // Favorites View
  if (view === 'favorites') {
    return (
      <div className="app favorites-page">
        <div className="container">
          <header>
            <h1 className="main-title">Your Favorite Questions</h1>
            <p className="description">
              A curated list of questions you've saved for later review.
            </p>
          </header>
          
          <button className="back-btn" onClick={navigateToQuiz}>
            <i className="fas fa-arrow-left"></i> Back to Quiz
          </button>
          
          {favorites.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-heart"></i>
              <p>You don't have any favorite questions yet. Click the heart icon on any question to add it!</p>
            </div>
          ) : (
            <div className="favorites-list">
              {favorites.map((fav, index) => (
                <div key={fav.id} className="favorite-item">
                  <div className="fav-meta">
                    <span className={`subject-tag ${fav.subject.toLowerCase()}-tag`}>
                      <i className={fav.subject === 'OS' ? 'fas fa-desktop' : fav.subject === 'DBMS' ? 'fas fa-database' : 'fas fa-cube'}></i>
                      {fav.subject}
                    </span>
                    <span className={`difficulty-tag ${fav.difficulty.toLowerCase()}-tag`}>
                      <i className="fas fa-star"></i>
                      {fav.difficulty}
                    </span>
                  </div>
                  <h3 className="fav-question-title">Question {index + 1}:</h3>
                  <p className="fav-question">{fav.question}</p>
                  <div className="answer-container">
                    <div className="answer-title">
                      <i className="fas fa-lightbulb"></i> Expert Answer:
                    </div>
                    <p className="answer-text">{fav.answer}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <Footer />
      </div>
    )
  }

  // Main Quiz View
  return (
    <div className="app">
      <div className="container">
        <header>
          <h1>Interview Prep Master</h1>
          <p className="description">
            Ace your technical interviews with curated questions from Operating Systems, Database Management Systems, and OOPs.
          </p>
        </header>

        <div className="progress-section">
          <h2>Your Progress</h2>
          <div className="progress-bars">
            <div className="progress-item">
              <label>OS</label>
              <div className="progress-track">
                <div 
                  className="progress-fill os-progress" 
                  style={{ width: `${progress.OS.total > 0 ? (progress.OS.viewed / progress.OS.total) * 100 : 0}%` }}
                >
                  <span>{progress.OS.viewed}/{progress.OS.total}</span>
                </div>
              </div>
            </div>
            <div className="progress-item">
              <label>DBMS</label>
              <div className="progress-track">
                <div 
                  className="progress-fill dbms-progress" 
                  style={{ width: `${progress.DBMS.total > 0 ? (progress.DBMS.viewed / progress.DBMS.total) * 100 : 0}%` }}
                >
                  <span>{progress.DBMS.viewed}/{progress.DBMS.total}</span>
                </div>
              </div>
            </div>
            <div className="progress-item">
              <label>OOPs</label>
              <div className="progress-track">
                <div 
                  className="progress-fill oops-progress" 
                  style={{ width: `${progress.OOPs.total > 0 ? (progress.OOPs.viewed / progress.OOPs.total) * 100 : 0}%` }}
                >
                  <span>{progress.OOPs.viewed}/{progress.OOPs.total}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="controls">
          <div className="filter-group">
            <h3>Subject</h3>
            <div className="subject-selection">
              <button 
                className={`btn filter-btn ${selectedSubject === 'all' ? 'active' : ''}`}
                onClick={() => handleSubjectChange('all')}
              >
                <i className="fas fa-globe"></i> All Subjects
              </button>
              <button 
                className={`btn filter-btn ${selectedSubject === 'OS' ? 'active' : ''}`}
                onClick={() => handleSubjectChange('OS')}
              >
                <i className="fas fa-desktop"></i> OS
              </button>
              <button 
                className={`btn filter-btn ${selectedSubject === 'DBMS' ? 'active' : ''}`}
                onClick={() => handleSubjectChange('DBMS')}
              >
                <i className="fas fa-database"></i> DBMS
              </button>
              <button 
                className={`btn filter-btn ${selectedSubject === 'OOPs' ? 'active' : ''}`}
                onClick={() => handleSubjectChange('OOPs')}
              >
                <i className="fas fa-cube"></i> OOPs
              </button>
            </div>
          </div>
          
          <div className="filter-group">
            <h3>Difficulty</h3>
            <div className="difficulty-selection">
              <button 
                className={`btn filter-btn ${selectedDifficulty === 'all' ? 'active' : ''}`}
                onClick={() => handleDifficultyChange('all')}
              >
                <i className="fas fa-star-half-alt"></i> All Levels
              </button>
              <button 
                className={`btn filter-btn ${selectedDifficulty === 'basic' ? 'active' : ''}`}
                onClick={() => handleDifficultyChange('basic')}
              >
                <i className="fas fa-star"></i> Basic
              </button>
              <button 
                className={`btn filter-btn ${selectedDifficulty === 'intermediate' ? 'active' : ''}`}
                onClick={() => handleDifficultyChange('intermediate')}
              >
                <i className="fas fa-star"></i> Intermediate
              </button>
              <button 
                className={`btn filter-btn ${selectedDifficulty === 'advanced' ? 'active' : ''}`}
                onClick={() => handleDifficultyChange('advanced')}
              >
                <i className="fas fa-star"></i> Advanced
              </button>
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <button className="btn generate-btn" onClick={() => generateRandomQuestion(questions)}>
            <i className="fas fa-random"></i> Generate Random Question
          </button>
          <button className="btn favorites-btn" onClick={navigateToFavorites}>
            <i className="fas fa-heart"></i> View Favorites ({favorites.length})
          </button>
        </div>

        {currentQuestion && (
          <div className="question-container">
            <div className="metadata">
              <span className={`subject-tag ${currentQuestion.subject.toLowerCase()}-tag`}>
                <i className={currentQuestion.subject === 'OS' ? 'fas fa-desktop' : currentQuestion.subject === 'DBMS' ? 'fas fa-database' : 'fas fa-cube'}></i> 
                {currentQuestion.subject}
              </span>
              <span className={`difficulty-tag ${currentQuestion.difficulty.toLowerCase()}-tag`}>
                <i className="fas fa-star"></i> 
                {currentQuestion.difficulty}
              </span>
              <button 
                className={`favorite-toggle ${currentQuestion.isFavorite ? 'active' : ''}`}
                onClick={toggleFavorite}
              >
                <i className={currentQuestion.isFavorite ? 'fas fa-heart' : 'far fa-heart'}></i>
              </button>
            </div>
            
            <p className="question-text">{currentQuestion.question}</p>
            
            {showAnswer && (
              <div className="answer-container">
                <div className="answer-title">
                  <i className="fas fa-lightbulb"></i> Expert Answer:
                </div>
                <p className="answer-text">{currentQuestion.answer}</p>
              </div>
            )}
            
            <div className="actions">
              <button className="btn previous-btn" onClick={handlePreviousQuestion} disabled={questionHistory.length < 1}>
                <i className="fas fa-arrow-left"></i> Previous
              </button>
              <button className="btn toggle-answer" onClick={toggleAnswer}>
                <i className={showAnswer ? 'fas fa-eye-slash' : 'fas fa-eye'}></i> 
                {showAnswer ? 'Hide Answer' : 'Reveal Answer'}
              </button>
              <button className="btn next-btn" onClick={() => generateRandomQuestion(questions)}>
                <i className="fas fa-arrow-right"></i> Next Question
              </button>
            </div>
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Questions</h3>
            <div className="stat-value">{stats.total}</div>
          </div>
          <div className="stat-card">
            <h3>OS Questions</h3>
            <div className="stat-value">{stats.OS}</div>
          </div>
          <div className="stat-card">
            <h3>DBMS Questions</h3>
            <div className="stat-value">{stats.DBMS}</div>
          </div>
          <div className="stat-card">
            <h3>OOPs Questions</h3>
            <div className="stat-value">{stats.OOPs}</div>
          </div>
          <div className="stat-card">
            <h3>Favorites</h3>
            <div className="stat-value">{favorites.length}</div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-info">
          <p>Created with passion by <b>Ashish</b></p>
          <p>IT, B.Tech, 4th Year, NIT Kurukshetra</p>
        </div>
        <div className="footer-links">
          <p>Connect with me:</p>
          <div className="social-icons">
            <a href="https://www.linkedin.com/in/ashish-saini-a641902b3/" target="_blank" rel="noopener noreferrer">
              <i className="fab fa-linkedin"></i>
            </a>
            <a href="https://github.com/ASHISH-SAINI78021" target="_blank" rel="noopener noreferrer">
              <i className="fab fa-github"></i>
            </a>
            <a href="https://ashish-saini-portfolio.netlify.app/" target="_blank" rel="noopener noreferrer">
              <i className="fas fa-globe"></i>
            </a>
          </div>
        </div>
      </div>
      <div className="footer-copyright">
        <p>&copy; 2024 Interview Prep Master. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

export default App