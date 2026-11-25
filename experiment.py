import numpy as np
from common import *

def run():
    templates={'storage':(['disk full','storage exhausted','volume capacity reached'],['disk allocation failed','storage capacity warning']),
               'auth':(['invalid password','token expired','login denied'],['authentication rejected','expired token detected']),
               'network':(['connection timeout','packet loss','socket reset'],['network packet dropped','connection retry timeout'])}
    train=[];labels=[];test=[];truth=[]
    for label,(group,(known,heldout)) in enumerate(templates.items()):
        for source in ['host-a','host-b','host-c']:
            for phrase in known:train.append(f'{source} error {phrase}');labels.append(label)
        for phrase in heldout:test.append(f'host-unseen error {phrase}');truth.append(label)
    vocab=bow_fit(train);x=bow(train,vocab);z=bow(test,vocab);labels=np.array(labels);truth=np.array(truth)
    # One-vs-rest trained classifiers, no held-out template fitting.
    models=[fit(x,(labels==i).astype(float),steps=600) for i in range(3)]
    scores=np.array([probability(z,w) for w in models]).T;pred=scores.argmax(1)
    return {'accuracy':float(np.mean(pred==truth)),'test_cases':[{'log':t,'expected':int(y),'prediction':int(p)} for t,y,p in zip(test,truth,pred)],
            'training_records':len(train),'checks':[check('host-unseen' not in ' '.join(train),'Host-separated evaluation'),check(len(test)==6,'Held-out phrase templates retained')],
            'scope':'Tiny authored IT logs, bag-of-words learned classifiers; no production log dataset or general incident-triage accuracy claim.'}
