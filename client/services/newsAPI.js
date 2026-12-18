import axios from 'axios'

class NewsAPI{
    constructor(){
        //Before hosting
      
       
       
        //after hosting
        // this._APIURL = '/api/ideas'
    }

    getNews(endPoint, global){
        
            
        // console.log('hello bili',this.global.APIURL)
        return axios.get(`${global.APIURL}${endPoint}?page=${global.page}`);
        // return axios.get('http://localhost:5000/api/news?page=1');
      
    }

    getSingleNews(id, global, endPoint){
        return axios.get(`${global.APIURL}${endPoint}/${id}`)
    }

    getData(endPoint, global, config = {}) {
    return axios.get(`${global.APIURL}${endPoint}`, config);
    }

    
    postNews(data, endPoint, global) {
    const url = `${global.APIURL}${endPoint}`;

    return axios.post(url, data)
        .then(response => {
            return response;
        })
        .catch(error => {
            throw error;
        });
}

    deleteNews(id, endPoint){
       
 
      return axios.delete(`${global.APIURL}${endPoint}/${id}`)
        
    }
}

export default new NewsAPI()