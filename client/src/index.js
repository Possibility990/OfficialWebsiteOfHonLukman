import './css/spinner.css'
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './css/style.css'
import './css/auth.css'
import './css/situation-room.css'
import './css/submitResult.css'
import './css/situationBroadcast.css'


// import NewsAPI from '../services/newsAPI';
import global from '../component/global';
import Utility  from '../component/utils';
import Modal from '../component/modal';
import NewsForm  from '../component/newsForm';
import NewsFormList from '../component/newsFormList';
import UniversityForm from '../component/universityform';
import UniformList from '../component/uniformList';
import CollegeForm from '../component/collegeForm';
import CollegeList from '../component/collegeList';
import AchievementForm from '../component/achievementForm';
import AchievementList from '../component/achivementList';
import SituationRoom from '../component/situation-room';
import Signup from '../component/signUp';
import Login from '../component/login';
import SubmitResults from '../component/submitResult';
import SituationBroadcast from '../component/situationBroadcast';



// const newsApi = new NewsAPI()
const utils = new Utility()
const newsForm = new NewsForm(global)
const newFromList = new NewsFormList()

 
 
 
async function init(){
    switch(global.currentPage){
        // case '/':
        // case '/home.html':
        case '/news.html': // also my news page
            console.log('you are in home page')
            // utils.showSpinner()
              newFromList._getNews(global);
          
           
        
            
            // utils.removeSpinner()

        break;
        case '/about.html':
          
            console.log('you are in about')
        break;
        case '/university.html':
            console.log('your are in university page')
            const uniformList = new UniformList(global, utils)
            uniformList.getUniStudents()
            
        break;
        case '/college.html':
            console.log('you are in college page')
            const  collList = new CollegeList(global, utils)
            collList.getCollStudents()
        break;
        case '/newsDetails.html':
            console.log('you are in news details page')
          
            newFromList.getSingle(global);
        break;
        case '/admin.html':
            console.log('you are in admin page')
            const modal = new Modal()
            newsForm.render();
         
        break;
        case '/universityform.html':
            console.log('you are in university form home page')
            const uniform = new UniversityForm(global, utils)
            
        break;
        case '/collegeform.html':
            console.log('you are in collge form page')
            const colFornm = new CollegeForm(global, utils)
        break;
        case '/achievementForm.html':
            const achievementForm = new AchievementForm(global, utils)
            console.log('You are in achievementForm page')
        break;
        case '/education.html':
             new AchievementList(global, utils);
        break;
        case '/health.html':
            new AchievementList(global, utils);
        break;
        case '/agriculture.html':
            new AchievementList(global, utils);
        break;
        case '/employment.html':
            new AchievementList(global, utils);
        break;
        case '/empowerment.html':
            new AchievementList(global, utils);
        break;
        case '/festive-supply.html':
            new AchievementList(global, utils);
        break;
        case '/human-capital-development.html':
            new AchievementList(global, utils);
        break;
        case '/palliative.html':
            new AchievementList(global, utils);
        break;
        case '/road-infrastructure.html':
            new AchievementList(global, utils);
        break;
        case '/rural-electrification.html':
            new AchievementList(global, utils);
        break;
        case '/skill-acquisition.html':
            new AchievementList(global, utils);
        break;
        case '/water-supply.html':
            new AchievementList(global, utils);
        break;
        case '/sign-up.html':
            new Signup(global, utils);
        break;
        case '/login.html':
            new Login(global, utils);
        break;
        case '/situation-room.html':
             new SituationBroadcast(global)
        break;
        case '/situation-management.html':
            new SituationRoom()
             alert('Youre in sitation management room')
        break;
        case '/submit-result.html':
            new SubmitResults(global)
             alert('Youre in sitation management room')
        break;

            
        
    }

    utils.highlightActiveLink()
}


document.addEventListener('DOMContentLoaded', init)

