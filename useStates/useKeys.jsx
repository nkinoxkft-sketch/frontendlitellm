import { api } from '../src/interceptor';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../src/main';
const getKeys = async () =>{

    console.log('asd')
    const response = await api.get('/getKeys');

    console.log(response)
    return response.data
  
};

export function useKeys() {
    
    const { isLogedIn } = useAuth()

    const { data, error, isLoading } = useQuery({
            
        queryKey: ['keys'],

        queryFn: getKeys,

        staleTime: 1000 * 60 * 5,

        enabled: isLogedIn,

    })
    

    return { data, error, isLoading };

}