(() => {
    const base = "https://www.gstatic.com/firebasejs/11.10.0/";
    const marker = "fieldwork-account-enabled";
    let connecting;
    function connect() {
        if (!connecting) connecting = initialize().catch(error => { connecting = undefined; throw error; });
        return connecting;
    }
    async function initialize() {
        if (!window.fieldworkFirebaseConfig) throw Error("Account setup is still in progress. Guest practice is available.");
        const [core, authSdk, store] = await Promise.all(["app","auth","firestore"].map(name => import(base+"firebase-"+name+".js")));
        const app = core.initializeApp(window.fieldworkFirebaseConfig);
        const auth = authSdk.getAuth(app);
        await auth.authStateReady();
        const db = store.initializeFirestore(app, {localCache:store.persistentLocalCache({
            tabManager:store.persistentMultipleTabManager()
        })});
        return {auth, authSdk, store, db};
    }
    async function openProgress(records) {
        if (!localStorage.getItem(marker)) return null;
        const {auth,authSdk,store,db} = await connect();
        const user = auth.currentUser;
        if (!user) {localStorage.removeItem(marker); return null;}
        authSdk.onAuthStateChanged(auth, current => {
            if (current?.uid !== user.uid) location.reload();
        });
        const collection = store.collection(db,"learners",user.uid,"problems");
        let status = "Connecting to account";
        const notify = () => window.dispatchEvent(new Event("fieldwork-sync"));
        await new Promise((resolve,reject) => {
            store.onSnapshot(collection,{includeMetadataChanges:true},snapshot => {
                for (const change of snapshot.docChanges()) {
                    const id = change.doc.id;
                    if (change.type === "removed") delete records[id];
                    else records[id] = change.doc.data();
                }
                status = snapshot.metadata.hasPendingWrites ? "Changes waiting to sync" :
                    snapshot.metadata.fromCache ? "Showing saved device copy" : "Synced to your account";
                notify();
                resolve();
            }, error => {status="Account sync unavailable"; notify(); reject(error);});
        });
        return {
            uid:user.uid, get status(){return status;},
            save(day,code,completed) {
                if (auth.currentUser?.uid !== user.uid) throw Error("Sign in again before saving.");
                const update = completed ? {code,completed:true} : {code};
                return store.setDoc(store.doc(collection,String(day)),update,{merge:true}).catch(error=>{
                    status="Could not sync this change";notify();throw error;
                });
            }
        };
    }
    window.fieldworkAccount = {marker,connect,openProgress};
})();
